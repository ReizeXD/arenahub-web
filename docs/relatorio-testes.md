# Relatório de Testes Ponta a Ponta — ArenaHub Web

**Etapa 7 — Integração e testes.** Este relatório registra a validação dos critérios de aceite de `docs/historias-escopo.md` diretamente no ambiente publicado (Vercel → Render → Neon), além do resultado da suíte automatizada do backend.

## 1. Ambiente

| Item | Valor |
| :-- | :-- |
| Frontend (Vercel) | https://arenahub-web.vercel.app |
| Backend (Render) | https://arenahub-web.onrender.com |
| Banco | PostgreSQL no Neon (migrations e seeds aplicados) |
| Execução dos testes de API | 02/12/2026, 20:11 (horário de Maceió) |
| Primeira resposta (*cold start* do Render) | 30,7 s |
| Mediana das respostas seguintes | 430 ms |

## 2. Metodologia

* **Fonte dos critérios:** cada caso referencia um critério de aceite (`CA-xx.y`) de `docs/historias-escopo.md` e os códigos/mensagens de erro de `docs/api-contract.md`.
* **Execução:** requisições HTTP reais contra a API publicada no Render, verificando status, `error.code`, `error.message` e o corpo da resposta.
* **Dados de teste:** apenas dados fictícios. Foram criados dois usuários descartáveis (`e2e-<timestamp>-a@example.com` e `e2e-<timestamp>-b@example.com`) e uma quadra temporária. Os testes de reserva usam somente essa quadra, para não ocupar horários das quadras de demonstração. Ao final, a quadra é excluída e suas reservas são removidas em cascata (`ON DELETE CASCADE`). As quadras do seed são apenas lidas.
* **Fuso horário:** horários de reserva calculados em UTC-3 (Maceió), coerentes com `backend/src/shared/domain/timezone.ts`.
* **Concorrência:** o critério `CA-03.5` foi verificado disparando 6 reservas simultâneas para o mesmo horário.

## 3. Resumo

_Seção em elaboração._

## 4. Testes da API publicada

_Seção em elaboração._

## 5. Testes da interface publicada (Vercel)

_Seção em elaboração._
