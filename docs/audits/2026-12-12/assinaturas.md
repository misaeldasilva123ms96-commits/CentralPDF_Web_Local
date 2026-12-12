# Assinaturas e distribuição

## PAdES e ICP-Brasil

O módulo de rubrica desenha uma aparência. A detecção em `assets/js/pdf-ingest.js` procura ByteRange e Contents e fundamenta um aviso. O teste `signature-warning.test.py` detectou o documento já assinado e confirmou o hash original. Isso não comprova confiança na cadeia, identidade do assinante ou validade da assinatura. O verificador deve ter estados separados para assinatura encontrada, integridade criptográfica, confiança e política.

Proposta para uma prova de conceito independente, sem acesso às chaves do usuário:

1. Analisar AcroForm, campos herdados /Sig, /V, /Perms, DocMDP e FieldMDP. Mapear revisões, exigir intervalos ordenados, dentro dos limites, cobrindo a revisão exceto o Contents reservado. Sinalizar bytes posteriores, revisões não cobertas e alterações vedadas. Recusar estruturas ambíguas. Nunca reserializar páginas já assinadas.
2. Em cópia, acrescentar uma revisão incremental com campo, widget, dicionário de assinatura, xref e Prev. Reservar espaço para Contents e fixar ByteRange antes do resumo. Calcular o digest dos intervalos localmente. Se a assinatura exceder a reserva, refazer a preparação e a autorização.
3. Exibir documento final, identidade, finalidade, política e provedor. Vincular consentimento de uso único ao hash, sessão, expiração e desafio. Um assinador externo confiável com token local ou HSM remoto assina os atributos CMS conforme a política. Evitar entregar um oráculo de assinatura genérico ao site. Nunca receber PFX, PIN, senha, chave privada ou armazenar credenciais. Não enviar PDFs ao provedor. Analisar privacidade e obter autorização específica antes de qualquer consulta externa.
4. Validar localmente o CMS SignedData destacado, atributos autenticados, messageDigest e certificado antes de inserir o CMS/CAdES em Contents. Conferir novamente os bytes e todas as assinaturas, a cadeia ICP-Brasil, usos de chave, política, algoritmos e período de validade. Exigir evidências LCR/OCSP e carimbo de ACT conforme o perfil. Serviços indisponíveis implicam resultado indeterminado.
5. Comparar PAdES B-B, B-T, B-LT e B-LTA com as políticas brasileiras vigentes, sem presumir equivalência. Para preservação de longo prazo, prever DSS, evidências de revogação e renovação de carimbos. Verificar com validador independente e, após autorização, com o VALIDAR do ITI usando documentos públicos sintéticos.

Backlog em ordem de dependência: leitor somente local e corpus assinado, validador de revisões, escrita incremental em sandbox, integração com assinador de homologação, testes de adulteração, certificado expirado e revogado, assinatura dupla e falhas de rede. Aceite requer resultados independentes repetíveis e revisão jurídica. Sem PoC criptográfica nesta rodada. O domínio do VALIDAR não abriu neste ambiente (403 do intermediário). Nenhum PDF foi transmitido. [Documentos do ITI](https://www.gov.br/iti/pt-br/assuntos/legislacao/documentos-principais) e [CMS RFC 5652](https://www.rfc-editor.org/rfc/rfc5652.html).

## Authenticode

| Alternativa | Guarda da chave | Custo e operação |
|---|---|---|
| Certificado de assinatura de código em token ou HSM local | Dispositivo sob controle do responsável | Aquisição, renovação, hardware e operação assistida. Útil para baixo volume. |
| Provedor de assinatura em nuvem | HSM do fornecedor, identidade federada de curta duração | Elegibilidade regional e empresarial, mensalidade ou consumo, auditoria de acesso e requisitos contratuais. |
| Integração com CI | Token em estação isolada ou serviço anterior com OIDC | A CI orquestra a assinatura. Exigir ambiente protegido, aprovador, escopo mínimo e proibir execução em PRs. |

Recomendação atual: manter compilação reproduzível e atestações. Antes de adquirir certificado, solicitar cotações de certificado público OV ou EV, TSA e eventual provedor qualificado ICP-Brasil. Custos de homologação, identificação, transações e carimbos dependem de contrato. Não usar certificado pessoal de assinatura de PDF para assinar software.

Após aprovação, conservar o binário bruto reproduzível, assinar uma cópia no Windows com SHA-256 e carimbo RFC 3161, executar `signtool verify /pa /all /v`, validar cadeia e revogação e só então recalcular hashes, montar o ZIP e atestar os artefatos finais. Registrar a ligação entre hashes antes e depois. SHA-256 indica igualdade com uma referência, a atestação vincula o artefato ao workflow e Authenticode vincula a assinatura ao editor. SmartScreen também usa reputação e pode alertar mesmo com certificado válido.

[SignTool](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool) · [Artifact Signing](https://learn.microsoft.com/en-us/azure/artifact-signing/overview). Nenhuma compra, assinatura ou contratação realizada.
