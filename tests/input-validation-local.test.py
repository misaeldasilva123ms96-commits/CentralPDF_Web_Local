"""Exercise the real intake, status and local log with an intercepted Sentry transport."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as playwright:
        for engine in ('chromium', 'firefox'):
            browser = getattr(playwright, engine).launch()
            page = browser.new_page(service_workers='block')
            page.route('https://**/*', lambda route: route.abort())
            page.add_init_script("""{
                const previous = window.fetch;
                window.envelopes = [];
                window.fetch = async (url, options) => {
                    if (String(url).includes('/envelope/')) {
                        envelopes.push(options.body);
                        return new Response('{}', {status: 200});
                    }
                    return previous(url, options);
                };
            }""")
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.wait_for_function('window.CentralPDFStable && window.CentralPDFConversionShortcuts')
            page.add_script_tag(url=f'http://127.0.0.1:{server.server_port}/app/node_modules/pdf-lib/dist/pdf-lib.min.js')
            page.evaluate("CentralPDFApp.selectTool('documentsToPdf')")
            assert page.evaluate('CentralPDFTelemetry.setConsent(true)')
            assert page.evaluate("""async () => {
                const result = await CentralPDFApp.processCurrentTool();
                await CentralPDFTelemetry.flush();
                return !result.ok && !envelopes.length && CentralPDFStable.getErrors().some(
                    item => item.kind === 'aviso' && item.message.includes('Selecione pelo menos um arquivo'));
            }""")
            assert 'Selecione pelo menos um arquivo' in page.locator('#statusBox').inner_text()
            page.evaluate("""window.addEventListener('centralpdf-status', event => {
                if (event.detail.type === 'error') window.lastErrorStatus = event.detail;
            })""")
            for preset in (False, True):
                if preset:
                    page.evaluate("CentralPDFConversionShortcuts.apply('Texto e HTML para PDF')")
                name = 'restrito.docx' if preset else 'incompativel.xyz'
                logs = page.evaluate("""async name => {
                    await CentralPDFApp.addFiles([new File(['sample'],name)]);
                    await CentralPDFTelemetry.flush();
                    return CentralPDFStable.getErrors();
                }""", name)
                assert any(log['kind'] == 'aviso' and name in log['message'] and
                           'código: unsupported' in log['source'] for log in logs), logs
                assert page.evaluate('envelopes.length') == 0
                assert page.evaluate('CentralPDFTelemetry.getStatus().pending') == 0
                status = page.locator('#statusBox')
                assert status.is_visible()
                text = status.inner_text()
                assert name in text and 'formatos aceitos' in text, text
                if preset:
                    assert 'HTML, HTM, TXT, MD, MARKDOWN, RTF' in text, text
                    assert 'DOCX' not in text and 'CSV' not in text, text
                else:
                    assert all(ext in text for ext in ('DOCX', 'ODT', 'CSV', 'PNG')), text
            # Replay the actual rejection after the old 2.5 s window, without sleeping.
            assert page.evaluate("""async () => {
                const now = Date.now;
                Date.now = () => now() + 60000;
                try {
                    window.dispatchEvent(new CustomEvent('centralpdf-status', {detail: lastErrorStatus}));
                } finally { Date.now = now; }
                await CentralPDFTelemetry.flush();
                return lastErrorStatus.cause === 'input_logged' && !envelopes.length;
            }""")
            empty = page.evaluate("""async () => {
                await CentralPDFApp.addFiles([new File([], 'vazio.txt')]);
                await CentralPDFTelemetry.flush();
                return CentralPDFStable.getErrors();
            }""")
            assert any('código: empty' in log['source'] for log in empty)
            assert 'vazio.txt' in page.locator('#statusBox').inner_text()
            assert page.evaluate('envelopes.length === 0 && CentralPDFTelemetry.getStatus().pending === 0')
            # Positive control proves the receiver is live after both rejections.
            page.evaluate("""async () => {
                CentralPDFStable.addLog('aviso','synthetic','entrada: documentsToPdf; código: encrypted');
                await CentralPDFTelemetry.flush();
            }""")
            assert page.evaluate("envelopes.length === 1 && envelopes[0].includes('input_encrypted')")
            page.evaluate("""async () => {
                await CentralPDFApp.addFiles([new File(['PRIVATE_BODY'], 'PRIVATE_NAME.txt')]);
                window.CentralPDFConversions.processDocumentsToPdf = async () => {
                    throw new Error('PRIVATE_ERROR PRIVATE_NAME.txt');
                };
            }""")
            # A one-file merge is user-correctable. A missing catalog is internal.
            assert page.evaluate("""async () => {
                envelopes.length = 0;
                const quality = CentralPDFToolQuality;
                const begin = quality.beginRun;
                quality.beginRun = context => begin({...context, tool:'merge'});
                try {
                    const result = await CentralPDFApp.processCurrentTool();
                    await CentralPDFTelemetry.flush();
                    return !result.ok && result.validation && !envelopes.length &&
                        CentralPDFStable.getErrors().some(item => item.kind === 'aviso' && item.message.includes('2 arquivos'));
                } finally { quality.beginRun = begin; }
            }""")
            for code in ['preflight_failure', 'tool_handler_failure', 'engine_unavailable']:
                if code == 'engine_unavailable':
                    page.evaluate('window.PDFLib = undefined')
                payloads = page.evaluate("""async code => {
                    envelopes.length = 0;
                    const catalog = CentralPDFApp.getToolCatalog;
                    if (code === 'preflight_failure') CentralPDFApp.getToolCatalog = () => ({});
                    let result;
                    try { result = await CentralPDFApp.processCurrentTool(); }
                    finally { CentralPDFApp.getToolCatalog = catalog; }
                    if (result.ok) throw new Error('Expected failure');
                    await CentralPDFTelemetry.flush();
                    if (CentralPDFTelemetry.getStatus().pending) throw new Error('Duplicate pending');
                    return envelopes;
                }""", code)
                assert len(payloads) == 1 and 'PRIVATE_' not in payloads[0], payloads
                event = json.loads(payloads[0].splitlines()[2])
                assert event['tags']['code'] == code, event
                assert event['fingerprint'] == ['centralpdf-diagnostics-v1',code,'documentsToPdf','runtime']
            browser.close()
            print(engine, 'local validation and positive telemetry control passed')
finally:
    server.shutdown()
    server.server_close()
