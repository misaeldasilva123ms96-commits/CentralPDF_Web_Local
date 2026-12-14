"""Exercise the real intake, status and local log with an intercepted Sentry transport."""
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
            page.evaluate("CentralPDFApp.selectTool('documentsToPdf')")
            assert page.evaluate('CentralPDFTelemetry.setConsent(true)')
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
            browser.close()
            print(engine, 'local validation and positive telemetry control passed')
finally:
    server.shutdown()
    server.server_close()
