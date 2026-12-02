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

| História | Descrição | Casos | Passaram | Falharam |
| :-- | :-- | :-: | :-: | :-: |
| Etapa 2 | Esqueleto ambulante — `/health` | 1 | 1 | 0 |
| HU-01 | Cadastro e login de usuário | 12 | 12 | 0 |
| HU-02 | Listagem de quadras e horários disponíveis | 13 | 13 | 0 |
| HU-03 | Agendamento de horário em quadra | 10 | 10 | 0 |
| HU-04 | Meus agendamentos (próximos e passados) | 3 | 3 | 0 |
| **Total** | | **39** | **39** | **0** |

## 4. Testes da API publicada

### Etapa 2 — `/health`

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| H-01 | — | Health check API + banco | `GET /health` | 200 — `api` e `database` = "ok" | 200 — conferido | ✅ Passou |

### HU-01 — Cadastro e login de usuário

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| T-01 | CA-01.1, CA-01.3 | Cadastro válido retorna token e dados públicos | `POST /auth/register` | 201 — token + `id`, `fullName`, `email`, sem senha/hash | 201 — conferido | ✅ Passou |
| T-02 | CA-01.5 | Cadastro com e-mail duplicado | `POST /auth/register` | 409 EMAIL_ALREADY_IN_USE — "Este e-mail já está cadastrado." | 409 EMAIL_ALREADY_IN_USE — "Este e-mail já está cadastrado." | ✅ Passou |
| T-03 | CA-01.1 | Senha sem número é recusada | `POST /auth/register` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "A senha precisa ter ao menos 8 caracteres, com letra e número." | ✅ Passou |
| T-04 | CA-01.1 | Senha com menos de 8 caracteres é recusada | `POST /auth/register` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "A senha precisa ter ao menos 8 caracteres, com letra e número." | ✅ Passou |
| T-05 | CA-01.1 | Nome só com espaços é recusado | `POST /auth/register` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "Informe o nome completo." | ✅ Passou |
| T-06 | CA-01.1 | E-mail em formato inválido é recusado | `POST /auth/register` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "Informe um e-mail válido." | ✅ Passou |
| T-07 | CA-01.3 | Login válido retorna token e dados públicos | `POST /auth/login` | 200 — token + dados públicos, sem hash | 200 — conferido | ✅ Passou |
| T-08 | CA-01.5 | Login com senha errada | `POST /auth/login` | 401 INVALID_CREDENTIALS — "E-mail ou senha incorretos." | 401 INVALID_CREDENTIALS — "E-mail ou senha incorretos." | ✅ Passou |
| T-09 | CA-01.5 | Login com e-mail inexistente (mesma mensagem) | `POST /auth/login` | 401 INVALID_CREDENTIALS — "E-mail ou senha incorretos." | 401 INVALID_CREDENTIALS — "E-mail ou senha incorretos." | ✅ Passou |
| T-10 | CA-01.3 | GET /auth/me com token válido | `GET /auth/me` | 200 — mesmo `id` do usuário do token | 200 — conferido | ✅ Passou |
| T-11 | CA-01.3 | GET /auth/me sem token | `GET /auth/me` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |
| T-12 | CA-01.3 | GET /auth/me com token adulterado | `GET /auth/me` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |

### HU-02 — Listagem de quadras e horários disponíveis

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| T-13 | CA-02.1 | Listagem pública traz todos os campos | `GET /courts` | 200 — ≥ 6 quadras com nome, modalidade, endereço, preço, foto e horários | 200 — conferido | ✅ Passou |
| T-14 | CA-02.2 | Filtro por modalidade (?sport=SOCIETY) | `GET /courts?sport=SOCIETY` | 200 — apenas quadras `SOCIETY` | 200 — conferido | ✅ Passou |
| T-15 | CA-02.2 | Busca por nome (?q=farol, sem diferenciar maiúsculas) | `GET /courts?q=farol` | 200 — apenas quadras com "farol" no nome/endereço | 200 — conferido | ✅ Passou |
| T-16 | CA-02.2 | Busca por endereço (?q=Benedito) | `GET /courts?q=Benedito` | 200 — apenas quadras com "benedito" no nome/endereço | 200 — conferido | ✅ Passou |
| T-17 | CA-02.2 | Modalidade inválida é recusada | `GET /courts?sport=XADREZ` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "Modalidade esportiva inválida." | ✅ Passou |
| T-18 | CA-02.1 | Detalhe de quadra existente | `GET /courts/jatiuca` | 200 — quadra com o `id` pedido | 200 — conferido | ✅ Passou |
| T-19 | CA-02.1 | Detalhe de quadra inexistente | `GET /courts/nao-existe-e2e` | 404 COURT_NOT_FOUND — "Quadra não encontrada." | 404 COURT_NOT_FOUND — "Quadra não encontrada." | ✅ Passou |
| T-20 | CA-02.3, CA-02.4 | Grade de amanhã: slots de 1h de openingHour a closingHour-1 | `GET /courts/jatiuca/availability?date=2026-12-03` | 200 — slots de 1h de `openingHour` até `closingHour - 1`, com `start`, `end`, `label`, `isAvailable` | 200 — conferido | ✅ Passou |
| T-21 | CA-02.4 | Grade de ontem: todos os slots indisponíveis | `GET /courts/jatiuca/availability?date=2026-12-01` | 200 — todos os slots com `isAvailable: false` | 200 — conferido | ✅ Passou |
| T-22 | CA-02.3 | Disponibilidade sem data | `GET /courts/jatiuca/availability` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "Informe uma data válida no formato YYYY-MM-DD." | ✅ Passou |
| T-23 | CA-02.3 | Disponibilidade com data impossível (2026-02-30) | `GET /courts/jatiuca/availability?date=2026-02-30` | 400 | 400 VALIDATION_ERROR — "Informe uma data válida no formato YYYY-MM-DD." | ✅ Passou |
| T-24 | CA-02.3 | Disponibilidade de quadra inexistente | `GET /courts/nao-existe-e2e/availability?date=2026-12-03` | 404 COURT_NOT_FOUND | 404 COURT_NOT_FOUND — "Quadra não encontrada." | ✅ Passou |
| T-25 | CA-02.4 | Slot reservado aparece como indisponível na grade | `GET /courts/{quadra-temporária}/availability?date=2026-12-03` | 200 — slot 10:00 indisponível e 11:00 disponível | 200 — conferido | ✅ Passou |

### HU-03 — Agendamento de horário em quadra

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| T-26 | CA-03.1 | Reserva sem token | `POST /bookings` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |
| T-27 | CA-03.1 | Reserva válida (amanhã 10:00, horário de Maceió) | `POST /bookings` | 201 — `durationMinutes: 60`, `end = start + 1h`, `userId` do JWT | 201 — conferido | ✅ Passou |
| T-28 | CA-03.5 | Mesmo horário reservado por outro usuário | `POST /bookings` | 409 SLOT_UNAVAILABLE — "Este horário já foi reservado." | 409 SLOT_UNAVAILABLE — "Este horário já foi reservado." | ✅ Passou |
| T-29 | CA-03.3 | Reserva em horário que já passou | `POST /bookings` | 422 SLOT_IN_THE_PAST — "Escolha um horário que ainda não passou." | 422 SLOT_IN_THE_PAST — "Escolha um horário que ainda não passou." | ✅ Passou |
| T-30 | CA-03.4 | Reserva antes da abertura (07:00) | `POST /bookings` | 422 OUTSIDE_OPERATING_HOURS — "A quadra não abre neste horário." | 422 OUTSIDE_OPERATING_HOURS — "A quadra não abre neste horário." | ✅ Passou |
| T-31 | CA-03.4 | Reserva no horário de fechamento (22:00) | `POST /bookings` | 422 OUTSIDE_OPERATING_HOURS — "A quadra não abre neste horário." | 422 OUTSIDE_OPERATING_HOURS — "A quadra não abre neste horário." | ✅ Passou |
| T-32 | CA-03.4 | Reserva em horário quebrado (10:30) | `POST /bookings` | 422 — "A quadra não abre neste horário." | 422 OUTSIDE_OPERATING_HOURS — "A quadra não abre neste horário." | ✅ Passou |
| T-33 | CA-03.2 | Reserva em quadra inexistente | `POST /bookings` | 404 COURT_NOT_FOUND — "Quadra não encontrada." | 404 COURT_NOT_FOUND — "Quadra não encontrada." | ✅ Passou |
| T-34 | CA-03.1 | Reserva com corpo inválido (sem start) | `POST /bookings` | 400 VALIDATION_ERROR | 400 VALIDATION_ERROR — "Informe uma data/hora inicial válida no formato ISO 8601." | ✅ Passou |
| T-35 | CA-03.5 | Concorrência: 6 reservas simultâneas no mesmo slot | `POST /bookings ×6 em paralelo` | 1× 201 e 5× 409 | 1× 201, 5× 409, outros: nenhum | ✅ Passou |

### HU-04 — Meus agendamentos (próximos e passados)

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| T-36 | CA-04.1 | GET /bookings/me sem token | `GET /bookings/me` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |
| T-37 | CA-04.1 | Reservas do usuário vêm com court e isPast=false para futura | `GET /bookings/me` | 200 — reserva futura com `isPast: false` e dados de `court` | 200 — conferido | ✅ Passou |
| T-38 | CA-04.1 | Conta demo do seed tem reserva passada com isPast=true | `GET /bookings/me` | 200 — reserva já encerrada com `isPast: true` | 200 — conferido | ✅ Passou |

## 5. Testes da interface publicada (Vercel)

_Seção em elaboração._
