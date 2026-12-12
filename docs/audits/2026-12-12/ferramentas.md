# Matriz das 34 ferramentas

Em Chromium, o ensaio abre arquivos sintéticos via API do aplicativo, configura opções ou usa os padrões e captura o Blob real do evento de resultado. O clique de download é interceptado. O teste não equivale a 34 salvamentos no sistema de arquivos. Cada módulo foi chamado sem arquivo antes do caso válido. Todos devolveram o erro previsto e nenhuma saída. Essa barreira é compartilhada. Testes adicionais de senha, corrupção e arquivos assinados constam no relatório.

Os bytes são tamanhos observados, não metas. As entradas e os relógios são regenerados, por isso a comparação com a base é funcional. As colunas indicam bytes do primeiro resultado. [Evidências e hashes](resultados.json).

ID | Ferramenta | Base | Candidata | Validação | Evidência ou limite
---|---|---:|---:|---|---
1 | Organizar PDF | 1525 | 1525 | VALIDADO | Ordem e hashes em redesign-3-exports, desfazer e 200 páginas em organizer-order-real.
2 | Editar PDF | 29265 | 29265 | VALIDADO | Inserção de imagem, mais seis cenários do editor em dois navegadores.
3 | Juntar PDFs | 2081 | 2081 | VALIDADO | 5 páginas e teste adicional de 600 páginas.
4 | Dividir PDF | 3029 | 3028 | VALIDADO | ZIP com PDFs internos reabertos e ordem verificada em redesign-3-exports.
5 | Extrair páginas | 1235 | 1235 | VALIDADO | Páginas 1 e 3, duas no destino.
6 | Girar páginas | 1533 | 1534 | VALIDADO | 90 graus em cada uma das três páginas.
7 | Marca-d’água | 2523 | 2523 | VALIDADO | Texto AUDITORIA extraído.
8 | Numerar páginas | 2238 | 2238 | PARCIAL | Número na primeira página. Sem conferência da sequência completa.
9 | JPG/PNG para PDF | 28273 | 28273 | VALIDADO | PNG sintético em PDF e teste de pixels e rotação.
10 | Converter imagens | 44154 | 44154 | VALIDADO | JPEG decodificado e dimensões lidas.
11 | Comprimir PDF | 16046 | 16047 | VALIDADO | Scan menor, vetor e texto preservados em controle independente, estabilidade sem ganho.
12 | PDF para JPG/PNG | 63652 | 63652 | VALIDADO | Três JPEGs decodificados.
13 | Recortar PDF | 1538 | 1539 | PARCIAL | PDF reaberto. Sem aferição dos limites de recorte.
14 | Limpar metadados | 1463 | 1462 | PARCIAL | Texto preservado. Sem auditoria de XMP e objetos anteriores.
15 | Normalizar PDF | 1524 | 1524 | PARCIAL | PDF legível. Sem confirmação de todas as caixas de página.
16 | Extrair texto | 263 | 263 | VALIDADO | Texto CONTRATO e marcadores de página.
17 | OCR e PDF pesquisável | 65887 | 65887 | VALIDADO | Texto pesquisável com CONTRATO e 1250, inclusive digitalização girada.
18 | Comparar PDFs | 101405 | 103691 | VALIDADO | 3 contra 2 páginas, CRC e imagens decodificadas incluindo a página ausente.
19 | Censura definitiva | 73480 | 73479 | VALIDADO | Três marcações, sem CONTRATO no texto da primeira página e região amostrada 100% preta. Não certifica ausência de todo dado residual.
20 | Criar formulário | 2802 | 2803 | VALIDADO | Campo audit_name reaberto.
21 | Assinar e rubricar | 29443 | 29443 | VALIDADO | Rubrica visual com nome Pessoa Teste. Sem assinatura criptográfica.
22 | PDF para Office | 136592 | 136592 | VALIDADO | XML DOCX, XLSX e PPTX validado, ida e volta visual em duas páginas.
23 | Documentos para PDF | 972 | 1032 | VALIDADO | Texto do DOCX conferido. WASM independente preservou cabeçalho, tabela, células e slides.
24 | Extrair imagens | 43620 | 43619 | VALIDADO | PNG interno decodificado e manifesto relido.
25 | Preparar para arquivamento | 2674 | 2677 | PARCIAL | PDF interno e JSON. Sem certificação PDF/A.
26 | Assistente documental | 2542 | 2542 | PARCIAL | ZIP de relatório e dados. Sem validação semântica completa.
27 | Extração estruturada | 1719 | 1719 | PARCIAL | CSV, JSON e HTML. Sem avaliação de precisão por campo.
28 | Auditoria documental | 2374 | 2374 | PARCIAL | Relatórios reabertos, sem aferir a cobertura de todos os alertas.
29 | Classificar e renomear | 3631 | 3633 | PARCIAL | PDF renomeado e reaberto. Uma classe sintética.
30 | Proteger PDF | 3609 | 3609 | VALIDADO | Criptografia e autenticação verificadas com acesso ao PDF.
31 | Remover senha | 2706 | 2706 | VALIDADO | Reabertura sem senha e cenários de senha ausente e errada.
32 | Diagnosticar PDF | 988 | 988 | VALIDADO | JSON e relatório. Também houve diagnóstico de arquivo corrompido.
33 | Recuperar PDF | 1524 | 1524 | PARCIAL | Exportação de arquivo saudável. Sem prova de restauração de conteúdo danificado.
34 | Fixar formulários | 1625 | 1625 | VALIDADO | Campos removidos e texto Pessoa Teste preservado.
