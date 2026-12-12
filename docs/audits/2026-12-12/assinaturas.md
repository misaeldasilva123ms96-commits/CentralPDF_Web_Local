# Assinaturas e distribuição

## PAdES e ICP-Brasil

O módulo de rubrica desenha uma aparência. A detecção em `assets/js/pdf-ingest.js` procura ByteRange e Contents e fundamenta um aviso. O teste `signature-warning.test.py` detectou o documento já assinado e confirmou o hash original. Isso não comprova confiança na cadeia, identidade do assinante ou validade da assinatura. O verificador deve ter estados separados para assinatura encontrada, integridade criptográfica, confiança e política.

Proposta para uma prova de conceito independente, sem acesso às chaves do usuário:

1. Analisar AcroForm, campos herdados /Sig, /V, /Perms, DocMDP e FieldMDP. Mapear revisões, exigir intervalos ordenados, dentro dos limites, cobrindo a revisão exceto o Contents reservado. Sinalizar bytes posteriores, revisões não cobertas e alterações vedadas. Recusar estruturas ambíguas. Nunca reserializar páginas já assinadas.
2. Em cópia, acrescentar uma revisão incremental com campo, widget, dicionário de assinatura, xref e Prev. Reservar espaço para Contents e fixar ByteRange antes do resumo. Calcular o digest dos intervalos localmente. Se a assinatura exceder a reserva, refazer a preparação e a autorização.
3. Exibir documento final, identidade, finalidade, política e provedor. Vincular consentimento de uso único ao hash, sessão, expiração e desafio. Um assinador externo confiável com token local ou HSM remoto assina os atributos CMS conforme a política. Evitar entregar um oráculo de assinatura genérico ao site. Nunca receber PFX, PIN, senha, chave privada ou armazenar credenciais. Não enviar PDFs ao provedor. Analisar privacidade e obter autorização específica antes de qualquer consulta externa.
4. Validar localmente o CMS SignedData destacado, atributos autenticados, messageDigest e certificado antes de inserir o CMS/CAdES em Contents. Conferir novamente os bytes e todas as assinaturas, a cadeia ICP-Brasil, usos de chave, política, algoritmos e período de validade. Exigir evidências LCR/OCSP e carimbo de ACT conforme o perfil. Serviços indisponíveis implicam resultado indeterminado.
5. Comparar PAdES B-B, B-T, B-LT e B-LTA com as políticas brasileiras vigentes, sem presumir equivalência. Para preservação de longo prazo, prever DSS, evidências de revogação e renovação de carimbos. Verificar com validador independente e, após autorização, com o VALIDAR do ITI usando documentos públicos sintéticos.

Backlog em ordem de dependência: leitor somente local e corpus assinado, validador de revisões, escrita incremental em sandbox, integração com assinador de homologação, testes de adulteração, certificado expirado e revogado, assinatura dupla e falhas de rede. Aceite requer resultados independentes repetíveis e revisão jurídica. A prova abaixo cobre somente integridade local de uma assinatura CMS existente. O domínio do VALIDAR não abriu neste ambiente (403 do intermediário). Nenhum PDF foi transmitido. [Documentos do ITI](https://www.gov.br/iti/pt-br/assuntos/legislacao/documentos-principais) e [CMS RFC 5652](https://www.rfc-editor.org/rfc/rfc5652.html).

## Authenticode

| Alternativa | Guarda da chave | Custo e operação |
|---|---|---|
| Certificado de assinatura de código em token ou HSM local | Dispositivo sob controle do responsável | Aquisição, renovação, hardware e operação assistida. Útil para baixo volume. |
| Provedor de assinatura em nuvem | HSM do fornecedor, identidade federada de curta duração | Elegibilidade regional e empresarial, mensalidade ou consumo, auditoria de acesso e requisitos contratuais. |
| Integração com CI | Token em estação isolada ou serviço anterior com OIDC | A CI orquestra a assinatura. Exigir ambiente protegido, aprovador, escopo mínimo e proibir execução em PRs. |

Recomendação atual: manter compilação reproduzível e atestações. Antes de adquirir certificado, solicitar cotações de certificado público OV ou EV, TSA e eventual provedor qualificado ICP-Brasil. Custos de homologação, identificação, transações e carimbos dependem de contrato. Não usar certificado pessoal de assinatura de PDF para assinar software.

Após aprovação, conservar o binário bruto reproduzível, assinar uma cópia no Windows com SHA-256 e carimbo RFC 3161, executar `signtool verify /pa /all /v`, validar cadeia e revogação e só então recalcular hashes, montar o ZIP e atestar os artefatos finais. Registrar a ligação entre hashes antes e depois. SHA-256 indica igualdade com uma referência, a atestação vincula o artefato ao workflow e Authenticode vincula a assinatura ao editor. SmartScreen também usa reputação e pode alertar mesmo com certificado válido.

[SignTool](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool) · [Artifact Signing](https://learn.microsoft.com/en-us/azure/artifact-signing/overview). Nenhuma compra, assinatura ou contratação realizada.


## Ensaio isolado de integridade

O exemplo abaixo testou apenas tests/fixtures/signed-synthetic.pdf (SHA-256 `ef5cc01153acb2ef5a2ca001b321ba6df789708411181ae349969b7dad6bc92b`). O CMS destacado adbe.pkcs7.detached cobre os intervalos [0,1622) e [6126,6610). O OpenSSL aceitou os bytes originais e rejeitou uma alteração de um bit feita em memória. A opção -noverify pula a validação do certificado autoassinado. Não usar como verificador geral, prova de PAdES, homologação do ITI ou demonstração de confiança. A expressão regular abaixo depende da estrutura fixa da amostra e não substitui um parser de objetos PDF.

```python
"""Read-only integrity demonstration for the repository fixture only.
No certificate trust or PAdES policy checks. Not a general-purpose PDF parser.
"""
from pathlib import Path
import re, subprocess, tempfile
src = Path('tests/fixtures/signed-synthetic.pdf').read_bytes()
assert b'/SubFilter /adbe.pkcs7.detached' in src
ranges = re.findall(rb'/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]', src)
assert len(ranges)==1
start, length, second, tail = map(int, ranges[0])
assert start==0 and 0<length<second<len(src) and second+tail==len(src)
gap=src[length:second]
assert re.fullmatch(rb'<[a-fA-F0-9]+>', gap)
signed=src[:length]+src[second:]
cms=bytes.fromhex(gap[1:-1].decode('ascii'))
with tempfile.TemporaryDirectory() as tmp:
    folder=Path(tmp)
    signature=folder/'signed.der'
    signature.write_bytes(cms)
    for label, data, valid in [('original',signed,True), ('changed',bytes([signed[0]^1])+signed[1:],False)]:
        content=folder/'content'
        content.write_bytes(data)
        result=subprocess.run(['openssl','cms','-verify','-inform','DER','-binary','-noverify','-in',str(signature),'-content',str(content)],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
        assert (result.returncode==0)==valid, result.stderr[:120]
        if not valid: assert b'content verify error' in result.stderr.lower()
        print(label, 'integrity OK' if valid else 'content rejected')

```
