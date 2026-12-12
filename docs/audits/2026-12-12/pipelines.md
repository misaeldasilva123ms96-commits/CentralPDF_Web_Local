# Pipelines da main desde a integração da PR 107

Nome | Execução | SHA | UTC | Resultado
---|---|---|---|---
Pages | [48985868733](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48985868733) | `fd036fa041d72a22cd6298d24aa199b3989e8f46` | 2026-12-12T14:30:59Z | success
CI | [48985868786](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48985868786) | `fd036fa041d72a22cd6298d24aa199b3989e8f46` | 2026-12-12T14:30:59Z | success
Pages | [48979303021](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48979303021) | `154ab44c5d2f2d0783aa1f5da9010af02496a3b0` | 2026-12-12T13:22:30Z | success
CI | [48979303022](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48979303022) | `154ab44c5d2f2d0783aa1f5da9010af02496a3b0` | 2026-12-12T13:22:30Z | failure
Dependabot Updates | [48533350335](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533350335) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:14:23Z | success
Dependabot Updates | [48533338313](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533338313) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:14:19Z | success
Dependabot Updates | [48533299666](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533299666) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:14:05Z | success
Dependabot Updates | [48533296812](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533296812) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:14:04Z | success
Dependabot Updates | [48533297337](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533297337) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:14:04Z | success
Pages | [48533113293](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533113293) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:13:00Z | success
CI | [48533113300](https://github.com/misaeldasilva123ms96-commits/CentralPDF_Web_Local/actions/runs/48533113300) | `2be7fe97651b9a72f7c3b10f76f7d6b87a08e7ca` | 2026-12-10T11:13:00Z | success

Filtro da API por main, ordenado pela criação. Nenhum cancelamento nesse intervalo. Na execução 48979303022, o job test retornou 3 por cinco alertas da biblioteca Go 1.26.11. A execução seguinte usou 1.26.12. No HEAD inicial passaram test, app-2-0, admin-staging, build e deploy. O ruleset de main exige test e build com atualização estrita. A API clássica de proteção respondeu acesso negado. O Pages reportou built e a página pública exibiu Web local 3.0.1 e o script tracing1. Isso não confirma uma release Windows nem a publicação das alterações deste PR.

Em pull_request, o job deploy do Pages é condicional. Não executar o workflow de release para validar a candidata. Consultar os checks do SHA final do PR antes de aprovar.
