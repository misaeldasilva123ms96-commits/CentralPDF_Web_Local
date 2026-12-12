# Distribuição e homologação

## Identificação

- Último lançamento encontrado [v3.0.0](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/releases/tag/v3.0.0), publicado em 06/11/2026. A listagem de tags e releases não trouxe v3.0.1.
- O executável 3.0.0 baixado tem SHA-256 `4cff359ca4517923a1fd7847df805f55efd2fbd58bdbc64598861145ddae411a`, igual ao arquivo de somas publicado. A API retornou uma atestação para esse digest. A CLI 2.46.0 do ambiente não possui o comando attestation. Usamos temporariamente a CLI oficial 2.107.0 com SHA-256 verificado. O download direto do bundle falhou. A API de atestações forneceu o bundle assinado no campo bundle. Com ele, gh attestation verify validou EXE e ZIP antigos para o repositório oficial. A declaração SLSA v1 identifica .github/workflows/release.yml e refs/tags/v3.0.0. O ZIP antigo passou em unzip -t e confere com o SHA-256 publicado e atestado `af52d8e5050dfcb94d3427d883636cb29600ff7366e499f92067b056742fb119`. Procedência não elimina os alertas.
- `go version` confirmou Go 1.26.10 no executável oficial. `govulncheck -mode=binary` 1.9.0 marcou GO-2026-6859, 7037, 7039, 7049, 7051 e 7052. São correspondências por símbolos e não demonstrações de exploração.
- [GO-2026-6859](https://vuln.go.dev/ID/GO-2026-6859.json), também CVE-2026-97054, é uma corrida em net/http em HTTP/1. O limite de MaxBytesReader precisa ser excedido enquanto o handler escreve cabeçalhos concorrentemente à leitura. Pode ocorrer panic e queda do servidor. Afeta a biblioteca padrão anterior a 1.26.11 e a série iniciada em 1.27.0-0 até antes de 1.27.4. O registro consultado não fundamenta uma nota CVSS aqui. Impacto potencial alto em disponibilidade, exposição estimada baixa no servidor de arquivos limitado ao loopback, sem uso direto desses limitadores ou upload. Não se conclui exploração a partir do scanner.
- No SHA inicial a correção já estava compilada em Go 1.26.12, SHA-256 `f4b0896fff39817f8489f1385c48f48c5f50831412c03903ee6eaabfedbf1584`. O build foi reproduzido e o scanner não apontou vulnerabilidades. O novo binário é necessário pela política específica do worker OCR.
- Candidata testada no código `d0f3247f106f0c74f8ff749d3f7f5fc820cf781a`, antes da inclusão deste relatório. Go 1.26.12, Windows amd64, sem CGO, dois builds idênticos em comparação binária. Nenhum achado no govulncheck nessa data. Não há assinatura Authenticode nova nem atestação oficial para a candidata.
- EXE de 6.172.672 bytes, SHA-256 `4e6a2f2d40fc612dc70f48583ebdf4cf7f8fdca48cf7a27253ae8fe5189ce50b`.
- ZIP local `CentralPDF_Web_Local_v3.0.1.zip`, SHA-256 `24e43a5e78eb3b159221cab030e9afab02a55f9a2d16f32e05deb83012644233`. PowerShell executou prepare-offline.ps1 e build-release.ps1 em Linux. A preparação Office verificou o pacote fixado e 247.783.769 bytes. Testados SHA-256 do EXE e ZIP, descompressão, CRC, 965 arquivos sem caminhos ascendentes ou colisões de caixa, manifesto Office e igualdade dos arquivos de execução com os locais. O pacote inclui documentos administrativos de referência, não o código do Admin na raiz. A soma do ZIP pode variar com horários, motores e documentação. Não reutilizar a soma acima ao empacotar outro commit.

Um segundo pacote de teste em `5a40a49e7acced164f5a98dcdfc678f01ba2bcf8` incluiu a primeira edição do relatório. Seus 1.022 blobs de origem foram comparados à árvore remota. O ZIP de 162.223.218 bytes teve 971 arquivos, SHA-256 `f8a31dae91f92e7422198dee950e4d75aaf418986a550574510962768c3f2bba`, mesmo EXE e testes de integridade e manifesto aprovados. A revisão documental posterior não integra esse ZIP. Nenhum dos pacotes foi publicado.

## Repetir em uma cópia limpa

1. Conferir Go 1.26.12, `go version -m CentralPDF_Local_Server.exe` e `sha256sum -c checksums.sha256`. Em server, executar `go test ./...`, `go vet ./...` e `CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -buildvcs=false -ldflags="-s -w -buildid=" -o ../repro.exe .` em shell POSIX. Comparar com cmp e rodar govulncheck nos binários.
2. Executar `pwsh -File scripts/prepare-offline.ps1` e `python scripts/prepare-office-engine.py`. Conferir `python scripts/verify-static-site.py . --require-engines`. Não misturar arquivos de outro build.
3. Em pasta de saída nova, usar `pwsh -File scripts/build-release.ps1 -Version 3.0.1 -OutputDirectory ../rc-revisao`. Conferir os dois hashes do arquivo .sha256 independente. Inspecionar integridade e conteúdo sem publicar.
4. Repetir os quatro ensaios preparados da configuração Pages e validar também com a política real do servidor Go. O servidor de teste Python não reproduz seus cabeçalhos.

## Aprovação pendente

- [ ] Em Windows 10 e 11 reais, extrair em perfil comum com espaços e acentos. Verificar assinaturas e hashes antes de abrir. Executar ABRIR_CENTRAL_PDF.bat. Confirmar porta dinâmica apenas em 127.0.0.1 e /__health 3.0.1, sem elevação nem exposição na LAN.
- [ ] Testar inicialização sem EXE em uma cópia isolada com Python. Esperar fallback na porta 8765 em loopback. Verificar mensagem clara sem ambos e testar PREPARAR_OFFLINE.bat em cópia sem motores. Não desativar proteção do sistema.
- [ ] Testar PDF grande, OCR em português, Office com cabeçalho e download com caracteres especiais. Desconectar a rede e repetir. Em cópia sem um motor, conferir aviso, restauração pelo preparador e ausência de perda do original. Encerrar o processo e confirmar liberação da porta. Fechar a aba por si só não comprova encerramento do servidor.
- [ ] Em iOS/Safari e Android/Chrome físicos, alternar orientação, zoom 200%, teclado virtual e leitor de tela. Enviar PDF, mover, editar texto, desfazer e exportar. Esperar foco visível, botões livres de sobreposição, reabertura correta e recuperação após interrupção. Repetir com armazenamento restrito.
- [ ] Confirmar o comportamento externo de retenção e os avisos no domínio público. Revisar licenças, SBOM, privacidade, checks finais, escopo de assinatura e aprovar publicação separadamente.

## Reversão

Antes do merge, simplesmente manter a branch isolada. Após eventual aprovação, reverter por um PR revisado e uma nova revisão de cache, preservando projetos e preferências. Evitar restaurar o consentimento automático ou distribuir novamente o executável 3.0.0. Em Windows, manter uma cópia intacta dos projetos e usar uma pasta de instalação separada com build já homologado e hash confirmado. Nunca sobrescrever uma tag ou artefato antigo.
