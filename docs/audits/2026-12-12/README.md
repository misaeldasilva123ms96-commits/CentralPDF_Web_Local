# Auditoria do Central PDF 3.0.1 em 12/12/2026

## Estado inicial

A branch fix/centralpdf-3.0.1-auditoria-estabilizacao estava livre. Foi criada em [fd036fa](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/commit/fd036fa041d72a22cd6298d24aa199b3989e8f46), HEAD de main. Os 1.015 blobs locais conferiram com a árvore remota antes das alterações. Nenhuma issue ou PR aberto na consulta inicial. Integrados #106 (ws e Wrangler), #107 (Dependabot), #102 (user-event 14.6.14) e #108 (navegação, recuperação e Go). Não duplicamos dependências. [Histórico de CI e Pages](pipelines.md).

Site estático da raiz e servidor 3.0.1, revisão de cache 63 na base e 64 na candidata, 34 famílias e 39 atalhos. O app React é uma migração separada. Admin 0.3.0. LibPDF experimental, OCR sujeito a reconhecimento incorreto, Office pode perder layout, a rubrica é visual e preparar arquivo não garante conformidade PDF/A. O site 3.0.1 publicado antes deste trabalho não representa a [distribuição Windows](distribuicao.md), ainda em 3.0.0.

## Matriz inicial e achados adicionais

ID | Evidência | Severidade | Impacto | Causa | Plano
---|---|---|---|---|---
A | CI 48979303022 | Alta | Build bloqueado | Go anterior ao patch | Conferir #108 e reproduzir o binário
B | 6 alertas na 3.0.0 | Alta potencial | Disponibilidade | Go 1.26.10 | Auditar e empacotar a candidata
C | Testes negativos de consentimento falharam na base | Alta | Transmissão opcional indevida | Configuração automática e ausência de preferência interpretada como autorização | Exigir opt-in
D | README e locks divergentes | Média | Build e suporte equivocados | Tabela antiga | Conferir versões em teste
E | Segunda abertura da censura sem marcações | Alta | Busca ignorada | Botões recriados sem eventos e abertura concorrente | Religar controles e sincronizar abertura
F | JPEG de zero bytes no ZIP | Média | Relatório quebrado | Páginas sem correspondente | Identificar ausência e decodificar imagens
G | Erro WASM no servidor Go | Alta | OCR local bloqueado | Worker blob herda política da página | Worker local com política restrita
H | Rejeição não tratada no WebKit | Alta | Recuperação sem aviso | IndexedDB pode falhar com erro nulo | Tratar falha e recomendar salvar manualmente
I | Alertas privados e Windows nativo | Alta | Garantia incompleta | Acesso e plataforma | Solicitar revisão humana

## Intervenções e resultados

ID | Prioridade | Pendência | Estado | Evidência | Próxima ação
---|---|---|---|---|---
A | P0 | CI e publicação anteriores | VALIDADO | 48985868786 e 48985868733 passaram | Verificar separadamente os checks do PR
B | P0 | Go e candidata | PARCIAL | Build idêntico, scanner sem achados, ZIP local verificado | Homologar Windows e autorizar distribuição
C | P1 | Telemetria | CORRIGIDO | admin-bridge, diagnostics-config e diagnostics-telemetry com testes JS e navegador | Confirmar retenção externa
D | P1 | Versões e #102 | CORRIGIDO | README, avisos, notas e tests/readme-versions.test.js | Manter locks revisados
E | P1 | Censura | CORRIGIDO | redaction-0.17, compare-redaction-engine e ensaio real com 3 áreas | Rever documentos complexos
F | P1 | Comparação | CORRIGIDO | compare-0.17 e tool-regression-real com CRC e decodificação | Variar tamanhos
G | P0 | OCR no servidor | CORRIGIDO | ocr-0.16, server/main.go e teste Go. OCR real em três motores | Conferir EXE nativo
H | P1 | Recuperação | PARCIAL | foundation.js, falha nula injetada e repetição no WebKit sem rejeição não tratada | Verificar restauração com restrição de quota
I | P1 | Secret scanning e code scanning | BLOQUEADO | API negou acesso e Dependabot Alerts desativado | Revisão pelo proprietário
J | P2 | Windows, Android e iOS físicos | NÃO TESTADO | Ambiente Linux | [Roteiro](distribuicao.md)
K | P2 | PAdES e Authenticode | REQUER APROVAÇÃO | [Viabilidade](assinaturas.md) | Escolher política e orçamento
L | P1 | Qualidade das saídas | PARCIAL | [34 ferramentas](ferramentas.md) e [hashes](resultados.json) | Aprofundar os 10 casos parciais

## Testes locais

Conjunto principal com **385 unidades contabilizadas, 385 aprovadas, 0 falhas finais e 0 ignoradas**. A unidade é um caso Vitest ou Go e, para testes sem coletor comum, um script inteiro. Não somar como se cada asserção fosse uma ferramenta.

- App com npm ci, 242 testes em 22 arquivos Vitest/jsdom, TypeScript e build Vite. Admin com npm ci, 28 testes, verificação de catálogo, tipos, build e navegador com autenticação simulada e MFA no Chromium e Firefox. As suítes de frontend rodaram no Node 24 local e a CI usa 22.
- 15 scripts JS, 93 scripts Python .test.py via run-browser-test e static_integrity.py, além de seis casos Go. Houve 39 verificações de sintaxe fora da contagem, go vet e 291 referências estáticas verificadas. A execução foi incremental. Testes afetados foram repetidos durante as correções.
- Extra, 52 documentos verificados por hash (45 públicos e sete gerados). No compatibility gate, 48 aceitos e quatro rejeições esperadas, nenhuma divergência, perda de arquivo ou rejeição não tratada. Assinatura existente detectada e fonte preservada. Dois PDFs reais sintéticos de 300 páginas geraram 125.927 bytes e 600 páginas. A leitura das páginas 1, 300, 301 e 600 retornou A 1, A 300, B 1 e B 300.
- Em Chromium, os 34 fluxos produziram saídas e rejeitaram entrada vazia. Foram 24 cenários validados no escopo indicado e dez parciais quanto à semântica. No editor, seis combinações de navegador e viewport, incluindo toque emulado. Temas, 39 atalhos e configurações passaram em Chromium e Firefox. Não é teste em dispositivo físico.
- Preparação local com PowerShell e pacote Office real. Ensaios adicionais de LibreOffice 2.7.2 em Chromium e Firefox com cabeçalho, tabela, gráficos de página, XLSX, slides e reativação offline. Reabertura offline do site preparado no Chromium com PDF.js Worker e junção de cinco páginas. Não foram testadas todas as ferramentas em modo avião.
- Servidor nativo Linux a partir dos mesmos fontes, caminho com espaços e acentos, /__health 3.0.1, somente 127.0.0.1 com porta dinâmica. Em 390 × 844 com toque emulado, Chromium, Firefox e WebKit WPE exportaram os 34 cenários cada, incluindo OCR, com recursos HTTPS remotos bloqueados. Foram 102 execuções complementares, sem erros de página não tratados e sem consentimento de métricas ou diagnósticos. O motor Office completo foi exercitado à parte em Chromium e Firefox. [Resultados por motor](navegadores.json). Não equivale a Safari físico. A CSP local já bloqueava o host administrativo, inclusive avisos e métricas. Não foi ampliada para permitir esse tráfego. O Firefox registrou bloqueios de manipuladores inline. Verificar funcionalidades auxiliares no Windows.

## Falhas encontradas durante a execução

A base exportava os 34 exemplos simples, mas o teste não voltava à censura nem decodificava todas as imagens. O primeiro ajuste de espera não bastou. Foi necessário religar os controles recriados. O novo teste de ZIP revelou o JPEG vazio. Também corrigimos a entrada DOCX sintética que produzia “Página undefined” e passou a exigir o texto real. Esses testes passaram após os ajustes. O OCR falhou antes em Chromium e WebKit no servidor Go e passou com política isolada. A recuperação no WebKit gerou erro nulo. A correção trata abortos e preserva o aviso, sem garantir persistência se o navegador negar armazenamento. O WebKit precisou de bibliotecas locais temporárias. A verificação de estrutura distinguiu a pasta legítima docs/proposals/admin do código privado do Admin.

## Segurança e privacidade

- npm audit reportou zero vulnerabilidades conhecidas nas árvores de app (173) e admin (228). Há uma dependência transitiva depreciada no Admin, node-domexception 1.0.0. Nenhuma atualização especulativa. Locks sem licença ausente no inventário consultado. Há MPL e componentes LGPL de desenvolvimento, incluindo libvips. Conferir obrigações de distribuição e disponibilidade do código modificado do motor Office antes de publicar. Não há parecer jurídico nem SBOM final.
- Actions fixadas por SHA, testes de cadeia de suprimento e governança aprovados. CodeQL não apareceu nos três workflows próprios. Proteção clássica, alertas privados e configurações externas não foram inferidos a partir de respostas indisponíveis. Busca local limitada de padrões de chaves privadas e tokens GitHub/AWS encontrou fixture sintética, marcador de formato em WASM e sequências em base64 dos motores fixados, sem credencial confirmada. Não cobre o histórico inteiro.
- Sem preferência válida, não há autorização de métricas nem de erros. O destino e a versão da preferência de diagnóstico devem coincidir. Métricas exigem o valor exato true. Autorizações explícitas anteriores são mantidas. Limpeza e revogação entre abas descartam pendências e interrompem novos envios. Desempenho requer escolha adicional. Não se pode retirar um pedido já entregue.
- Os testes verificaram receptores interceptados, campos permitidos, ausência de conteúdo bruto, credenciais omitidas, revogação, limitação e offline. Estatísticas usam UUID de aba em memória, IDs de evento, atividade, ferramenta e resultado. Sentry usa categorias fixas e, se autorizado, tempos e identificadores aleatórios. Os dados de transporte podem incluir IP e user-agent. Não foram auditados cookies ou políticas internas dos provedores. Consultas GET de avisos públicos e obtenção de motores online são tráfego funcional separado. Para documentos sensíveis, preparar motores e trabalhar desconectado.
- Segundo a configuração documentada do Admin, deduplicação e orçamento por sete dias, agregados por 90 e auditoria por 180. Confirmar execução da limpeza, região, minimização de IP, retenção do Sentry, base legal, operadores e canal de direitos. Uma autorização técnica não garante conformidade LGPD. A redução esperada da amostra do Admin é intencional.
- Revisão defensiva limitada aos controles existentes. Avisos usam textContent, dados nos relatórios de comparação são escapados, o service worker exclui a API administrativa e pedidos diferentes de GET. CSP principal sem eval JavaScript, WASM permitido nos workers locais específicos e janela Office isolada com exceção própria. Manter revisão de entradas não confiáveis, consumo de memória e relatórios HTML. Não há prova de ausência de XSS ou de falhas desconhecidas.

O ensaio complementar usa as mesmas rotinas JavaScript setup e run de tests/tool-regression-real.py contra o endereço impresso pelo binário Go Linux, em vez do servidor HTTP do harness. Contexto limpo por motor, touch habilitado, HTTPS interceptado com abort, processamento na ordem do catálogo com desbloqueio depois da proteção. A tabela registra bytes e hash do primeiro resultado por motor. As sondagens de consentimento com receptor interceptado são separadas.

Aprovar somente após os checks da revisão exata e as verificações externas. Nenhum merge, deploy, tag, compra ou publicação foi solicitado por esta branch.
