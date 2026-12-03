# Relatório de Testes Ponta a Ponta — ArenaHub Web

**Etapa 7 — Integração e testes.** Este relatório registra a validação dos critérios de aceite de `docs/historias-escopo.md` diretamente no ambiente publicado (Vercel → Render → Neon), pela API (seção 4) e pela interface (seção 5), além do resultado da suíte automatizada do backend.

## 1. Ambiente

| Item | Valor |
| :-- | :-- |
| Frontend (Vercel) | https://arenahub-web.vercel.app |
| Backend (Render) | https://arenahub-web.onrender.com |
| Banco | PostgreSQL no Neon (migrations e seeds aplicados) |
| Execução dos testes de API | 02/12/2026, 20:11 (horário de Maceió) |
| Execução dos testes de interface | 02/12/2026, 21:18–21:24 (horário de Maceió) |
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
| HU-05 | Modo Proprietário: cadastrar e listar minhas quadras | 12 | 12 | 0 |
| HU-06 | Modo Proprietário: editar e excluir quadra | 10 | 10 | 0 |
| **Total** | | **61** | **61** | **0** |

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

### HU-05 — Modo Proprietário: cadastrar e listar minhas quadras

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| T-39 | CA-05.2 | GET /courts/mine sem token | `GET /courts/mine` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |
| T-40 | CA-05.3 | POST /courts sem token | `POST /courts` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |
| T-41 | CA-05.3 | Cadastro de quadra válida (imageUrl vazia) | `POST /courts` | 201 — `ownerId` = usuário do JWT; `imageUrl` vazia aceita | 201 — conferido | ✅ Passou |
| T-42 | CA-05.2, CA-05.4 | Quadra nova aparece em "Minhas Quadras" do dono | `GET /courts/mine` | 200 — contém a quadra nova e só quadras do dono | 200 — conferido | ✅ Passou |
| T-43 | CA-05.2 | "Minhas Quadras" de outro usuário não mostra a quadra | `GET /courts/mine` | 200 — não contém a quadra de outro usuário | 200 — conferido | ✅ Passou |
| T-44 | CA-05.4 | Quadra nova aparece no catálogo público | `GET /courts` | 200 — contém a quadra nova | 200 — conferido | ✅ Passou |
| T-45 | CA-05.3 | Invariante: Nome vazio | `POST /courts` | 400 ou 422 — "Informe um nome válido para a quadra." | 400 VALIDATION_ERROR — "Informe um nome válido para a quadra." | ✅ Passou |
| T-46 | CA-05.3 | Invariante: Endereço vazio | `POST /courts` | 400 ou 422 — "Informe o endereço da quadra." | 400 VALIDATION_ERROR — "Informe o endereço da quadra." | ✅ Passou |
| T-47 | CA-05.3 | Invariante: Preço zero | `POST /courts` | 400 ou 422 — "O valor por hora deve ser maior que zero." | 422 INVALID_COURT_DATA — "O valor por hora deve ser maior que zero." | ✅ Passou |
| T-48 | CA-05.3 | Invariante: Fechamento igual à abertura | `POST /courts` | 400 ou 422 — "O horário de fechamento deve ser posterior ao de abertura." | 422 INVALID_COURT_DATA — "O horário de fechamento deve ser posterior ao de abertura." | ✅ Passou |
| T-49 | CA-05.3 | Invariante: Fechamento depois de 24h | `POST /courts` | 400 ou 422 | 422 INVALID_COURT_DATA — "O horário de fechamento deve ser posterior ao de abertura." | ✅ Passou |
| T-50 | CA-05.3 | Invariante: Modalidade inválida | `POST /courts` | 400 ou 422 | 400 VALIDATION_ERROR — "Modalidade esportiva inválida." | ✅ Passou |

### HU-06 — Modo Proprietário: editar e excluir quadra

| ID | Critério | Cenário | Requisição | Esperado | Obtido | Status |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| T-51 | CA-06.1 | Dono edita a própria quadra | `PUT /courts/{quadra-temporária}` | 200 — preço e horário de fechamento atualizados | 200 — conferido | ✅ Passou |
| T-52 | CA-06.2 | Outro usuário tenta editar | `PUT /courts/{quadra-temporária}` | 403 FORBIDDEN_COURT_ACTION — "Você só pode gerenciar quadras que você mesmo cadastrou." | 403 FORBIDDEN_COURT_ACTION — "Você só pode gerenciar quadras que você mesmo cadastrou." | ✅ Passou |
| T-53 | CA-06.3 | Edição com preço negativo aplica a mesma invariante | `PUT /courts/{quadra-temporária}` | 400 ou 422 — "O valor por hora deve ser maior que zero." | 422 INVALID_COURT_DATA — "O valor por hora deve ser maior que zero." | ✅ Passou |
| T-54 | CA-06.1 | Edição de quadra inexistente | `PUT /courts/nao-existe-e2e` | 404 COURT_NOT_FOUND | 404 COURT_NOT_FOUND — "Quadra não encontrada." | ✅ Passou |
| T-55 | CA-06.1 | Edição sem token | `PUT /courts/{quadra-temporária}` | 401 UNAUTHORIZED | 401 UNAUTHORIZED — "Autenticação obrigatória." | ✅ Passou |
| T-56 | CA-06.2 | Outro usuário tenta excluir | `DELETE /courts/{quadra-temporária}` | 403 FORBIDDEN_COURT_ACTION — "Você só pode gerenciar quadras que você mesmo cadastrou." | 403 FORBIDDEN_COURT_ACTION — "Você só pode gerenciar quadras que você mesmo cadastrou." | ✅ Passou |
| T-57 | CA-06.1 | Dono exclui a própria quadra | `DELETE /courts/{quadra-temporária}` | 204 — sem corpo | 204 — conferido | ✅ Passou |
| T-58 | CA-06.1 | Quadra excluída não é mais encontrada | `GET /courts/{quadra-temporária}` | 404 COURT_NOT_FOUND | 404 COURT_NOT_FOUND — "Quadra não encontrada." | ✅ Passou |
| T-59 | CA-06.1 | Reservas da quadra excluída somem (ON DELETE CASCADE) | `GET /bookings/me` | 200 — nenhuma reserva da quadra excluída | 200 — conferido | ✅ Passou |
| T-60 | CA-06.1 | Exclusão de quadra inexistente | `DELETE /courts/nao-existe-e2e` | 404 COURT_NOT_FOUND | 404 COURT_NOT_FOUND — "Quadra não encontrada." | ✅ Passou |

## 5. Testes da interface publicada (Vercel)

Os fluxos de cada história foram percorridos na interface publicada, ligada à API do Render e ao banco Neon. Além dos critérios de aceite, foram conferidos os estados obrigatórios do `AGENTS.md` (carregamento com aviso de *cold start*, erro com "Tentar novamente" e lista vazia) e a acessibilidade (teclado, rótulos, contraste e foco). As capturas de tela estão em [`docs/evidencias/`](evidencias/).

### 5.1 Ambiente e metodologia

| Item | Valor |
| :-- | :-- |
| Interface testada | https://arenahub-web.vercel.app |
| Execução | 02/12/2026: *cold start* real às 20:38; demais casos entre 21:18 e 21:24 (horário de Maceió) |
| Navegador | Google Chrome (modo *headless*) controlado pelo Playwright (`playwright-core` 1.65.2), janela de 1280×800, idioma pt-BR, fuso `America/Maceio` |
| Varredura de acessibilidade | axe-core 4.14.1, regras WCAG 2.0 e 2.1 nos níveis A e AA |

* **Como foi testado:** os scripts clicam, digitam e leem a tela como uma pessoa usuária. Cada verificação compara o texto exibido com a mensagem de `docs/api-contract.md` ou com o critério da história.
* **Dados de teste:** apenas dados fictícios. Dois usuários descartáveis (`e2e-ui-<timestamp>-a@example.com` e `e2e-ui-<timestamp>-b@example.com`) e uma quadra temporária ("Quadra Teste UI …") cadastrada pela própria tela do Modo Proprietário. As reservas foram feitas só nessa quadra, que foi excluída pela interface no fim (I-34), levando junto as reservas (I-35). A conta de demonstração do seed foi usada apenas para leitura (histórico, Minhas Quadras e varreduras).
* **Lentidão e falha simuladas:** para conferir os estados de carregamento e de erro sem derrubar a API, o navegador de teste atrasou em 6 s ou bloqueou as requisições de uma tela específica (`page.route`). A aplicação publicada não foi alterada.
* **Capturas:** nenhuma mostra token, senha ou dado real. As senhas aparecem mascaradas e os nomes e e-mails visíveis são fictícios (usuários de teste e contas do seed).
* **Rede local:** durante as execuções houve quedas momentâneas na rede da máquina de teste (`ERR_NETWORK_CHANGED`). Os casos afetados foram repetidos, e isso está anotado na linha correspondente.

### 5.2 Resumo

| Bloco | Casos | Passaram | Falharam |
| :-- | :-: | :-: | :-: |
| HU-01 — Cadastro e login | 8 | 8 | 0 |
| HU-02 — Catálogo e horários | 7 | 7 | 0 |
| HU-03 — Agendamento | 4 | 4 | 0 |
| HU-04 — Meus agendamentos | 3 | 3 | 0 |
| HU-05 — Cadastrar e listar minhas quadras | 7 | 7 | 0 |
| HU-06 — Editar e excluir quadra | 6 | 6 | 0 |
| Estados de carregamento e erro | 15 | 15 | 0 |
| Acessibilidade | 6 | 5 | 1 |
| **Total** | **56** | **55** | **1** |

Todos os critérios de aceite passaram na interface. A única falha é de acessibilidade (A-05, contraste do contorno de foco dos botões principais) e foi corrigida nesta branch (observação 1).

### 5.3 Fluxos por história

#### HU-01 — Cadastro e login de usuário

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| I-01 | CA-01.1 | Cadastro | Envio do cadastro com campos vazios | Mensagem "Informe seu nome completo." em alerta, sem chamar a API | Alerta: "Informe seu nome completo." | ✅ Passou | [hu01-cadastro-validacao](evidencias/hu01-cadastro-validacao.png) |
| I-02 | CA-01.1 | Cadastro | Senha sem número / curta | "A senha precisa ter ao menos 8 caracteres, com letra e número." | Alerta: "A senha precisa ter ao menos 8 caracteres, com letra e número." | ✅ Passou | — |
| I-03 | CA-01.1, CA-01.3 | Cadastro | Cadastro válido | Redireciona para o catálogo já autenticado: nome na barra, botão "Sair" e seletor de modo | Redirecionou para "/" com "Usuária Teste UI A" na barra, botão "Sair" e seletor de modo | ✅ Passou | [hu01-cadastro-sucesso](evidencias/hu01-cadastro-sucesso.png) |
| I-04 | CA-01.5 | Cadastro | Cadastro com e-mail já usado | "Este e-mail já está cadastrado." | Alerta: "Este e-mail já está cadastrado." | ✅ Passou | [hu01-cadastro-email-duplicado](evidencias/hu01-cadastro-email-duplicado.png) |
| I-05 | CA-01.5 | Login | Login com senha errada | "E-mail ou senha incorretos." | Alerta: "E-mail ou senha incorretos." | ✅ Passou | [hu01-login-erro](evidencias/hu01-login-erro.png) |
| I-06 | CA-01.3 | Login | Login válido e saída | Entra e mostra o nome; "Sair" volta para /login e apaga a sessão | Entrou como "Usuária Teste UI A"; após "Sair", voltou para /login e o token foi removido | ✅ Passou | — |
| I-07 | CA-01.3 | Sessão | Recarregar a página mantém a sessão | Após F5 o usuário continua autenticado (GET /auth/me) | Após recarregar, barra mostra "Usuária Teste UI A" | ✅ Passou | — |
| I-08 | CA-03.1 | Rotas protegidas | Visitante abre /bookings, /courts/mine e /courts/new | Redireciona para /login | /bookings → /login; /courts/mine → /login; /courts/new → /login | ✅ Passou | — |

#### HU-02 — Catálogo de quadras e horários disponíveis

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| I-09 | CA-02.1 | Catálogo | Catálogo lista as quadras com todos os campos | Cada cartão com nome, modalidade, endereço, horário "08h às 22h", preço "R$ 120,00/h" e foto ou fallback | 8 cartões, todos completos (7 com foto e 1 com fallback); ex.: Arena Jatiúca — Society — 08h às 22h — R$ 120,00/h | ✅ Passou | [hu02-catalogo](evidencias/hu02-catalogo.png) |
| I-10 | CA-02.2 | Catálogo | Filtro por modalidade (chip "Basquete") | Só quadras de Basquete; chip com aria-pressed="true" | 1 cartão, de Basquete; chip com aria-pressed="true" | ✅ Passou | [hu02-filtro-modalidade](evidencias/hu02-filtro-modalidade.png) |
| I-11 | CA-02.2 | Catálogo | Busca por texto sem acento ("jatiuca") e por bairro ("benedito") | Encontra "Arena Jatiúca" e "Arena Benedito Bentes", sem diferenciar acento/maiúscula | "jatiuca" → Arena Jatiúca; "BENEDITO" → Arena Benedito Bentes | ✅ Passou | [hu02-busca](evidencias/hu02-busca.png) |
| I-12 | CA-02.2 | Catálogo | Busca sem resultado | Estado vazio "Nenhuma quadra encontrada" com botão "Limpar filtros" que restaura a lista | Título "Nenhuma quadra encontrada"; após "Limpar filtros": 8 cartões e busca vazia | ✅ Passou | [hu02-busca-vazia](evidencias/hu02-busca-vazia.png) |
| I-13 | CA-02.3, CA-02.4 | Detalhe da quadra | Grade de hoje da Arena Jatiúca (08h–22h) | 14 slots de 1h, de "08:00 – 09:00" a "21:00 – 22:00"; horários que já passaram desabilitados; data mínima = hoje | 14 slots (08:00 – 09:00 … 21:00 – 22:00), todos indisponíveis porque às 21h já tinham passado; data e mínimo = 02/12/2026 | ✅ Passou | [hu02-detalhe-grade](evidencias/hu02-detalhe-grade.png) |
| I-14 | CA-02.4, CA-03.1 | Detalhe da quadra | Visitante escolhe um horário de amanhã | Grade de amanhã carregada; painel pede "Entrar" ou "Criar conta" em vez de confirmar | 14 de 14 livres amanhã; o painel mostra "Entrar" e "Criar conta" e não tem botão de confirmar | ✅ Passou | [hu02-detalhe-visitante](evidencias/hu02-detalhe-visitante.png) |
| I-15 | CA-02.1 | Detalhe da quadra | Quadra inexistente (/courts/nao-existe-ui) | Alerta "Quadra não encontrada." com "Tentar novamente" | Alerta "Quadra não encontrada." com "Tentar novamente" | ✅ Passou | [hu02-quadra-inexistente](evidencias/hu02-quadra-inexistente.png) |

#### HU-03 — Agendamento de horário

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| I-16 | CA-03.1 | Detalhe da quadra | Selecionar 10:00 de amanhã na quadra de teste | Slot com aria-pressed="true"; resumo com quadra, data, "10:00 – 11:00" e "R$ 75,50" | Slot com aria-pressed="true"; resumo: Quadra Teste UI 64252 · 03/12/2026 · 10:00 – 11:00 · R$ 75,50 | ✅ Passou | [hu03-resumo](evidencias/hu03-resumo.png) |
| I-17 | CA-03.1, CA-02.4 | Detalhe da quadra | Confirmar o agendamento | Mensagem de sucesso e o slot 10:00 passa a "Indisponível" | "Reserva confirmada para 03/12/2026 (10:00 – 11:00) na Quadra Teste UI 64252."; slot 10:00 → Indisponível | ✅ Passou | [hu03-reserva-confirmada](evidencias/hu03-reserva-confirmada.png) |
| I-18 | CA-03.5 | Detalhe da quadra | Dois usuários escolhem 11:00; o segundo confirma depois | "Este horário já foi reservado."; grade recarrega com 11:00 indisponível e seleção limpa | Alerta "Este horário já foi reservado."; slot 11:00 → Indisponível; painel voltou para "Confirmar reserva" | ✅ Passou | [hu03-conflito](evidencias/hu03-conflito.png) |
| I-19 | CA-03.3 | Detalhe da quadra | Data no passado digitada no campo (ontem) | Todos os slots "Indisponível" e desabilitados (não há como reservar horário que já passou) | 14 slots, todos "Indisponível" e desabilitados | ✅ Passou | [hu03-horarios-passados](evidencias/hu03-horarios-passados.png) |

#### HU-04 — Meus agendamentos

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| I-20 | CA-04.4 | Meus Agendamentos | Conta sem reservas, abas Próximos e Passados | Estados vazios informativos com atalho "Explorar quadras" | Próximos: "Nenhum agendamento futuro"; Passados: "Nenhum jogo no histórico"; atalho leva a /courts | ✅ Passou | [hu04-vazio](evidencias/hu04-vazio.png) |
| I-21 | CA-04.2, CA-04.3 | Meus Agendamentos | Três reservas futuras (criadas na ordem 10h, 11h, 09h) | Aba Próximos com 3 itens em ordem 09:00, 10:00, 11:00; cada item com quadra, modalidade, endereço, data, horário e valor | Contador 3; ordem 09:00, 10:00, 11:00; 1º item: Quadra Teste UI 64252 · Futsal · Rua Fictícia, 100 — Bairro Teste · 03/12/2026 · 09:00 – 10:00 · R$ 75,50 · selo "Próximo" | ✅ Passou | [hu04-proximos](evidencias/hu04-proximos.png) |
| I-22 | CA-04.2, CA-04.3 | Meus Agendamentos | Conta de demonstração do seed, aba Passados | Reserva já encerrada com selo "Passado", ordem do mais recente ao mais antigo | 3 reservas passadas com selo "Passado", da mais recente (01/12) à mais antiga (27/11); aba com aria-selected="true" | ✅ Passou | [hu04-passados](evidencias/hu04-passados.png) |

#### HU-05 — Modo Proprietário: cadastrar e listar minhas quadras

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| I-23 | CA-05.1 | Barra de navegação | Alternar para Modo Proprietário | Vai para Minhas Quadras sem novo login; botão com aria-pressed="true"; menu do proprietário | Foi para /courts/mine; botão com aria-pressed="true"; menu: Minhas Quadras · Nova Quadra · Catálogo; continua logada como "Usuária Teste UI A" | ✅ Passou | — |
| I-24 | CA-05.2 | Minhas Quadras | Conta nova sem quadras | Estado vazio "Você ainda não cadastrou nenhuma quadra" com atalho de cadastro | Título "Você ainda não cadastrou nenhuma quadra"; atalho leva a /courts/new | ✅ Passou | [hu05-minhas-quadras-vazia](evidencias/hu05-minhas-quadras-vazia.png) |
| I-25 | CA-05.3 | Nova quadra | Envio com nome vazio e com preço zero | "Informe um nome válido para a quadra." e "O valor por hora deve ser maior que zero." | "Informe um nome válido para a quadra." / "O valor por hora deve ser maior que zero." | ✅ Passou | [hu05-form-validacao](evidencias/hu05-form-validacao.png) |
| I-26 | CA-05.3 | Nova quadra | Seletor de horário de funcionamento (00h–24h) | Abertura de 00:00 a 23:00; fechamento só depois da abertura, até 24:00; resumo dos slots | Abertura 00:00–23:00; abrindo 23:00 o fechamento vira 24:00 ("1 horário de 1h por dia: 23:00 – 24:00."); abrindo 08:00 o fechamento vai de 09:00 a 24:00 ("14 horários de 1h por dia: de 08:00 – 09:00 até 21:00 – 22:00.") | ✅ Passou | — |
| I-27 | CA-05.3, CA-05.4 | Nova quadra | Cadastro válido com URL da foto vazia | Pré-visualização com fallback; após salvar, a quadra aparece em Minhas Quadras com o gradiente da modalidade | Pré-visualização com o gradiente de Futsal; cartão "Quadra Teste UI 64252" — R$ 75,50/h — 08h às 22h, com gradiente; 1 quadra em Minhas Quadras | ✅ Passou | [hu05-form-preenchido](evidencias/hu05-form-preenchido.png)<br>[hu05-minhas-quadras](evidencias/hu05-minhas-quadras.png) |
| I-28 | CA-05.4 | Catálogo | Quadra nova aparece no catálogo geral | Busca pelo nome encontra a quadra | Catálogo: Quadra Teste UI 64252 | ✅ Passou | [hu05-catalogo-nova-quadra](evidencias/hu05-catalogo-nova-quadra.png) |
| I-29 | CA-05.2 | Minhas Quadras | Outro usuário no Modo Proprietário | Não vê a quadra criada pelo primeiro usuário | A quadra do outro usuário não aparece; estado vazio exibido | ✅ Passou | — |

#### HU-06 — Modo Proprietário: editar e excluir quadra

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| I-30 | CA-06.3 | Editar quadra | Abrir edição e salvar com preço zero | Formulário pré-preenchido; alerta "O valor por hora deve ser maior que zero." | Pré-preenchido com nome, "75,50", Futsal e 08h–22h; alerta "O valor por hora deve ser maior que zero." | ✅ Passou | [hu06-edicao-validacao](evidencias/hu06-edicao-validacao.png) |
| I-31 | CA-06.1 | Editar quadra | Dono altera preço para 90,00 e fechamento para 23:00 | Volta para Minhas Quadras com "R$ 90,00/h" e "08h às 23h"; grade passa a ter 15 slots | Cartão: R$ 90,00/h, 08h às 23h; grade de amanhã com 15 slots (último 22:00 – 23:00) | ✅ Passou | [hu06-edicao-salva](evidencias/hu06-edicao-salva.png) |
| I-32 | CA-06.2 | Editar quadra | Outro usuário abre /courts/{id}/edit | Alerta "Você só pode gerenciar quadras que você mesmo cadastrou." e nenhum formulário | Alerta "Você só pode gerenciar quadras que você mesmo cadastrou."; nenhum formulário exibido | ✅ Passou | [hu06-edicao-outro-usuario](evidencias/hu06-edicao-outro-usuario.png) |
| I-33 | CA-06.1 | Minhas Quadras | Excluir pede confirmação e "Cancelar" mantém a quadra | Caixa "Confirmar exclusão desta quadra?"; após Cancelar a quadra continua | "Confirmar exclusão desta quadra?"; após "Cancelar" a quadra continua | ✅ Passou | [hu06-exclusao-confirmacao](evidencias/hu06-exclusao-confirmacao.png) |
| I-34 | CA-06.1 | Minhas Quadras | Confirmar exclusão | "Quadra excluída com sucesso."; a quadra some de Minhas Quadras e do catálogo | "Quadra excluída com sucesso."; a quadra sumiu de Minhas Quadras e a busca no catálogo não a encontra | ✅ Passou | [hu06-exclusao-sucesso](evidencias/hu06-exclusao-sucesso.png) |
| I-35 | CA-06.1 | Meus Agendamentos | Reservas da quadra excluída (usuário B) | Somem da aba Próximos (ON DELETE CASCADE) | Aba Próximos com 0 itens e estado vazio | ✅ Passou | — |

### 5.4 Estados de carregamento, erro e lista vazia

Todas as telas que buscam dados mostram um indicador com `role="status"` e, depois de cerca de 3 s, o aviso de *cold start*. Em caso de falha, mostram um alerta com `role="alert"` e o botão "Tentar novamente", que refaz a busca sem recarregar a página.

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| E-01 | Carregamento | Catálogo | Primeiro acesso real com o Render hibernado (02/12, 20:38) | Indicador de carregamento e, após ~3 s, "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | Aviso visível 3,6 s após abrir a página; a lista não apareceu dentro dos 90 s observados (ver observação 3); logo depois a API respondeu normalmente (`/health` em 3,0 s) | ✅ Passou | [cold-start-real](evidencias/cold-start-real.png) |
| E-02 | Carregamento | Catálogo | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Carregando quadras disponíveis..." (role="status", aria-live="polite"); aviso apareceu 3,3 s depois do indicador | ✅ Passou | [estado-carregando-catalogo](evidencias/estado-carregando-catalogo.png) |
| E-03 | Carregamento | Detalhe da quadra | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Carregando detalhes da quadra..." (role="status", aria-live="polite"); aviso apareceu 3,3 s depois do indicador | ✅ Passou | — |
| E-04 | Carregamento | Grade de horários | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Consultando grade de horários..." (role="status", aria-live="polite"); aviso apareceu 2,8 s depois do indicador | ✅ Passou | — |
| E-05 | Carregamento | Meus Agendamentos | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Carregando seus agendamentos..." (role="status", aria-live="polite"); aviso apareceu 2,8 s depois do indicador | ✅ Passou | [estado-carregando-agendamentos](evidencias/estado-carregando-agendamentos.png) |
| E-06 | Carregamento | Minhas Quadras | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Carregando suas quadras..." (role="status", aria-live="polite"); aviso apareceu 2,8 s depois do indicador | ✅ Passou | — |
| E-07 | Carregamento | Editar quadra | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Carregando dados da quadra..." (role="status", aria-live="polite"); aviso apareceu 2,8 s depois do indicador | ✅ Passou | — |
| E-08 | Carregamento | Restauração de sessão | Resposta da API atrasada em 6 s | Indicador com role="status"; após ~3 s aparece "Conectando ao servidor... o primeiro acesso pode levar até 1 minuto." | "Restaurando sua sessão..." (role="status", aria-live="polite"); aviso apareceu 3,3 s depois do indicador | ✅ Passou | — |
| E-09 | Erro | Catálogo | API inacessível (requisição bloqueada) e depois liberada | Alerta (role="alert") "Não foi possível conectar ao servidor. Tente novamente em instantes." + "Tentar novamente", que recarrega os dados | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes." com "Tentar novamente"; após liberar a API e clicar, os dados carregaram | ✅ Passou | [estado-erro-catalogo](evidencias/estado-erro-catalogo.png) |
| E-10 | Erro | Detalhe da quadra | API inacessível (requisição bloqueada) e depois liberada | Alerta (role="alert") "Não foi possível conectar ao servidor. Tente novamente em instantes." + "Tentar novamente", que recarrega os dados | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes." com "Tentar novamente"; após liberar a API e clicar, os dados carregaram | ✅ Passou | — |
| E-11 | Erro | Grade de horários | API inacessível (requisição bloqueada) e depois liberada | Alerta (role="alert") "Não foi possível conectar ao servidor. Tente novamente em instantes." + "Tentar novamente", que recarrega os dados | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes." com "Tentar novamente"; após liberar a API e clicar, os dados carregaram | ✅ Passou | [estado-erro-grade](evidencias/estado-erro-grade.png) |
| E-12 | Erro | Meus Agendamentos | API inacessível (requisição bloqueada) e depois liberada | Alerta (role="alert") "Não foi possível conectar ao servidor. Tente novamente em instantes." + "Tentar novamente", que recarrega os dados | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes." com "Tentar novamente"; após liberar a API e clicar, os dados carregaram | ✅ Passou | [estado-erro-agendamentos](evidencias/estado-erro-agendamentos.png) |
| E-13 | Erro | Minhas Quadras | API inacessível (requisição bloqueada) e depois liberada | Alerta (role="alert") "Não foi possível conectar ao servidor. Tente novamente em instantes." + "Tentar novamente", que recarrega os dados | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes." com "Tentar novamente"; após liberar a API e clicar, os dados carregaram | ✅ Passou | — |
| E-14 | Erro | Editar quadra | API inacessível (requisição bloqueada) e depois liberada | Alerta (role="alert") "Não foi possível conectar ao servidor. Tente novamente em instantes." + "Tentar novamente", que recarrega os dados | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes." com "Tentar novamente"; após liberar a API e clicar, os dados carregaram | ✅ Passou | — |
| E-15 | Erro | Restauração de sessão | Recarregar a página com a API inacessível estando logado | Alerta com "Tentar novamente"; o token não é apagado e a sessão volta ao tentar de novo | Alerta "Não foi possível conectar ao servidor. Tente novamente em instantes."; token mantido; ao tentar de novo, a sessão voltou (ver observação 4) | ✅ Passou | [estado-erro-sessao](evidencias/estado-erro-sessao.png) |

Os estados de lista vazia foram verificados junto com os fluxos:

| Tela | Mensagem | Ação oferecida | Casos |
| :-- | :-- | :-- | :-- |
| Catálogo (busca sem resultado) | "Nenhuma quadra encontrada" | "Limpar filtros" | I-12 |
| Meus Agendamentos — Próximos | "Nenhum agendamento futuro" | "Explorar quadras" | I-20, I-35 |
| Meus Agendamentos — Passados | "Nenhum jogo no histórico" | "Explorar quadras" | I-20 |
| Minhas Quadras | "Você ainda não cadastrou nenhuma quadra" | "Cadastrar primeira quadra" | I-24, I-29 |
| Grade de horários | "Sem horários configurados" | — | Não alcançável: como `openingHour < closingHour`, toda quadra tem ao menos um horário |

### 5.5 Acessibilidade

| ID | Critério | Tela | Cenário | Esperado | Obtido | Status | Evidência |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| A-01 | Teclado | Login → Catálogo → Detalhe | Entrar e reservar um horário usando só o teclado (Tab, Enter, Espaço, setas) | Todo o fluxo é concluído sem mouse e a reserva é confirmada | Login por Tab + digitação + Enter; busca → "Ver horários" (Enter); seta ↑ no segmento do dia levou a data a 03/12/2026; Espaço selecionou 08:00 – 09:00; Enter em "Confirmar agendamento": "Reserva confirmada para 03/12/2026 (08:00 – 09:00) na Quadra Teste UI 64252." Na execução completa (21:21) o login falhou por queda de rede local ("Não foi possível conectar ao servidor"); o caso foi repetido isoladamente às 21:23 | ✅ Passou | [a11y-teclado-slot](evidencias/a11y-teclado-slot.png)<br>[a11y-teclado-confirmar](evidencias/a11y-teclado-confirmar.png) |
| A-02 | Teclado | Modo Proprietário | Trocar de modo, abrir o formulário e cancelar exclusão só com teclado | Botões de modo, links do menu, campos do formulário e confirmação de exclusão alcançáveis por Tab | "Modo Proprietário" acionado com Enter; "Excluir" abriu a confirmação e "Cancelar" manteve a quadra (ver observação 2); ordem do formulário: Nome da quadra → Modalidade → Valor por hora (R$) → Endereço completo → Horário de abertura → Horário de fechamento → URL da foto (opcional) → Cancelar → Cadastrar quadra | ✅ Passou | — |
| A-03 | Rótulos | Login, Cadastro, Catálogo, Detalhe da quadra, Nova quadra, Editar quadra | Todo campo de formulário tem rótulo associado (`<label htmlFor>`) | 100% dos input/select com label | Os 21 campos têm rótulo. Login: E-mail, Senha · Cadastro: Nome completo, E-mail, Senha · Catálogo: Buscar quadra · Detalhe: Escolha a data · Nova quadra e Editar quadra: Nome da quadra, Modalidade, Valor por hora (R$), Endereço completo, Horário de abertura, Horário de fechamento, URL da foto (opcional) | ✅ Passou | — |
| A-04 | Contraste e WCAG 2.1 AA | Login, Cadastro, Catálogo, Catálogo vazio, Detalhe + horário selecionado, Meus Agendamentos, Minhas Quadras, Nova quadra (com erro), Erro de conexão | Varredura automática com axe-core (tags wcag2a, wcag2aa, wcag21a, wcag21aa) | 0 violações, incluindo color-contrast (texto ≥ 4,5:1) | Nenhuma violação nas 9 telas; 293 textos com contraste verificado; 20 sobre foto ou gradiente revisados à mão (ver observação 9) | ✅ Passou | — |
| A-05 | Foco visível | Catálogo, Login, Minhas Quadras | Navegar com Tab e medir o contorno de foco (outline) contra o fundo | Todo elemento focado mostra contorno; contraste do contorno ≥ 3:1 (WCAG 1.4.11) | Todos os 12 tipos de elemento focável mostram contorno, mas o dos botões principais (`.primary-button`: "Entrar", "Criar conta", "Confirmar agendamento"…) tem só 1,29:1; os demais ficam entre 4,22:1 e 6,46:1. Corrigido nesta branch (ver observação 1) | ❌ Falhou | [a11y-teclado-confirmar](evidencias/a11y-teclado-confirmar.png) |
| A-06 | Reflow | Catálogo, Detalhe, Login, Cadastro, Meus Agendamentos, Minhas Quadras, Nova quadra | Largura de 320 px (equivale a zoom de 400%) | Sem rolagem horizontal (WCAG 1.4.10) | Nenhuma das 7 telas rola na horizontal | ✅ Passou | [a11y-320px-catalogo](evidencias/a11y-320px-catalogo.png)<br>[a11y-320px-detalhe](evidencias/a11y-320px-detalhe.png) |

**Ordem de Tab.** No login: ArenaHub → Quadras → Entrar → Criar conta → E-mail → Senha → botão "Entrar" → link "Criar conta". No detalhe da quadra: voltar → campo de data → horários livres → "Confirmar agendamento". Horários indisponíveis ficam fora da ordem de Tab (botões `disabled`) e o leitor de tela recebe o estado pelo texto "Disponível", "Selecionado" ou "Indisponível" e por `aria-pressed`.

**Varredura axe-core por tela (A-04).**

| Tela | Violações | Textos com contraste verificado | Para revisão manual |
| :-- | :-: | :-: | :-: |
| Login | 0 | 15 | 0 |
| Cadastro | 0 | 18 | 0 |
| Catálogo | 0 | 56 | 9 |
| Catálogo vazio | 0 | 20 | 0 |
| Detalhe com horário selecionado | 0 | 55 | 1 |
| Meus Agendamentos | 0 | 17 | 1 |
| Minhas Quadras | 0 | 61 | 7 |
| Nova quadra com erro de validação | 0 | 33 | 2 |
| Erro de conexão | 0 | 18 | 0 |

**Contorno de foco medido (A-05).** Contraste entre a cor do contorno e o fundo ao redor do elemento.

| Elemento | Exemplo | Cor do contorno | Contraste |
| :-- | :-- | :-- | :-: |
| Marca e links do menu | "ArenaHub", "Quadras" | `#00855d` | 4,65:1 |
| Campos de formulário | "Buscar quadra" | `#00855d` | 4,65:1 |
| Chips de modalidade | "Todas" | `#00855d` | 4,65:1 |
| Botões de modo | "Modo Atleta" | `#00855d` | 4,22:1 |
| Botões secundários e links de texto | "Editar", "Horários", "Sair", "Criar conta" | `#00855d` | 4,65:1 |
| Botão de perigo | "Excluir" | `#ba1a1a` | 6,46:1 |
| **Botões principais** | "Entrar", "Criar conta", "Confirmar agendamento" | **`#85f8c4`** | **1,29:1** ❌ |
| Botões principais, após a correção (build local) | "Entrar" | `#00855d` | 4,65:1 ✅ |

### 5.6 Observações da interface

1. **Contorno de foco dos botões principais com contraste baixo (A-05) — corrigido nesta branch.** Os botões `.primary-button` usavam `--color-primary-fixed` (`#85f8c4`) no contorno de foco, com 1,29:1 contra o fundo claro, abaixo dos 3:1 da WCAG 1.4.11. O commit `fix(frontend): raise primary button focus outline contrast` passa a usar `--color-primary-container` (`#00855d`), a mesma cor do foco dos demais elementos. No build local o contorno ficou com 4,65:1, e `format:check`, `lint` e `build` passaram sem erros. A interface publicada só terá a correção depois do deploy.
2. **O foco do teclado volta ao início da página depois de algumas ações.** Ao acionar "Excluir" ou "Cancelar" em Minhas Quadras e "Confirmar agendamento" no detalhe da quadra, o botão acionado sai da tela e o foco vai para o `<body>`. Quem usa teclado precisa percorrer o menu de novo. As mensagens de sucesso têm `role="status"` e são anunciadas por leitores de tela, então o fluxo funciona. Mesmo assim, ficaria melhor levar o foco para "Sim, excluir" ao abrir a confirmação, de volta para "Excluir" ao cancelar e para a mensagem de sucesso depois da reserva.
3. **Sem tempo limite no primeiro acesso (E-01).** O `apiClient` não define tempo limite para o `fetch`. No *cold start* real, a lista não apareceu dentro dos 90 s observados e a tela ficou só no carregamento, sem oferecer "Tentar novamente". Um tempo limite (por exemplo, 60 a 70 s com `AbortController`) levaria a tela ao estado de erro que já existe.
4. **Barra de navegação deslogada durante erro de sessão (E-15).** Se `GET /auth/me` falha por rede, a tela mostra o alerta com "Tentar novamente" e mantém o token, mas a barra exibe "Entrar" e "Criar conta". Pelo código de `App.tsx`, rotas protegidas também redirecionam para `/login` nesse estado. Ao tentar de novo a sessão volta, mas a barra pode levar a um novo login desnecessário.
5. **Contadores das abas durante erro (E-12).** Quando Meus Agendamentos não carrega, as abas mostram "Próximos 0" e "Passados 0" ao lado do alerta, o que sugere que não há reservas. Esconder os contadores durante o carregamento e o erro evita essa leitura.
6. **Campo de data aceita data passada pelo teclado (I-19).** O atributo `min` limita só o calendário. Pelo teclado é possível escolher uma data passada: no A-01, a seta ↑ no segmento do mês levou 12/2026 para 01/2026. A grade mostra todos os horários como "Indisponível", então não há como reservar no passado; o ajuste seria só de conveniência.
7. **Abas de Meus Agendamentos.** As abas usam `role="tab"` e `aria-selected` e ambas são alcançáveis por Tab, mas não seguem todo o padrão WAI-ARIA de abas (setas para alternar, `aria-controls` e painel com `aria-labelledby`). Funciona; o ajuste é opcional.
8. **Filtro no cliente.** O catálogo carrega `GET /courts` uma vez e filtra no navegador, sem diferenciar acentos e maiúsculas (I-10 a I-12). A interface não usa `?sport=` e `?q=` do contrato (ver item 5 da seção 7 e PR #12).
9. **Contraste sobre imagem.** O axe marcou 20 elementos para revisão manual por estarem sobre foto ou gradiente: o selo da modalidade e o texto do fallback. O selo usa texto branco sobre `rgba(11, 28, 48, 0.82)`, o que dá pelo menos 9,8:1 mesmo sobre uma foto branca. O texto do fallback é decorativo (`aria-hidden`) e repete o selo.
10. **Catálogo publicado.** Além das 6 quadras do seed, o catálogo tem "Arena UFAL" e "Teste", cadastradas por integrantes do grupo durante o desenvolvimento. Vale conferir se "Teste" deve continuar no catálogo antes da apresentação.
11. **Dados residuais.** Os usuários fictícios `e2e-ui-*@example.com` criados nas execuções continuam no banco, pois o escopo não prevê exclusão de conta. As quadras temporárias e suas reservas foram excluídas.

## 6. Testes automatizados e qualidade

Suíte do backend executada com `npm test` (Vitest): **68 de 68 testes passando** em 13 arquivos. Os testes unitários usam repositórios *in-memory*; os de integração exercitam as rotas HTTP com `supertest`.

| Arquivo | Tipo | Testes | Passaram |
| :-- | :-- | :-: | :-: |
| `tests/integration/auth.routes.test.ts` | Integração (HTTP) | 4 | 4 |
| `tests/integration/bookings.routes.test.ts` | Integração (HTTP) | 4 | 4 |
| `tests/integration/courts.routes.test.ts` | Integração (HTTP) | 7 | 7 |
| `tests/unit/auth/authService.test.ts` | Unitário | 9 | 9 |
| `tests/unit/bookings/createBookingUseCase.test.ts` | Unitário | 10 | 10 |
| `tests/unit/bookings/listUserBookingsUseCase.test.ts` | Unitário | 2 | 2 |
| `tests/unit/courts/createCourtUseCase.test.ts` | Unitário | 11 | 11 |
| `tests/unit/courts/deleteCourtUseCase.test.ts` | Unitário | 3 | 3 |
| `tests/unit/courts/getCourtAvailabilityUseCase.test.ts` | Unitário | 6 | 6 |
| `tests/unit/courts/getCourtByIdUseCase.test.ts` | Unitário | 2 | 2 |
| `tests/unit/courts/listCourtsUseCase.test.ts` | Unitário | 4 | 4 |
| `tests/unit/courts/listOwnerCourtsUseCase.test.ts` | Unitário | 2 | 2 |
| `tests/unit/courts/updateCourtUseCase.test.ts` | Unitário | 4 | 4 |

Checklist do `AGENTS.md` executado em `backend/` e `frontend/`:

| Verificação | Backend | Frontend |
| :-- | :-: | :-: |
| `npm run format:check` | ✅ | ✅ |
| `npm run lint` (0 erros, 0 warnings) | ✅ | ✅ |
| `npm test` | ✅ 68/68 | — (sem suíte) |
| `npm run build` | ✅ | ✅ |

## 7. Observações

Nenhum critério de aceite falhou. Pontos registrados durante os testes:

1. **Status diferente para a mesma regra de quadra (`CA-05.3`).** Nome vazio, endereço vazio e modalidade inválida são barrados pelo schema Zod na camada de apresentação (`400 VALIDATION_ERROR`); preço e horários são barrados pela entidade de domínio (`422 INVALID_COURT_DATA`). Os dois status estão previstos no contrato e as mensagens estão corretas, mas o comportamento deve ficar explícito na documentação da API.
2. **Mensagem pouco específica para `closingHour` acima de 24.** O caso T-49 é recusado corretamente (`422`), porém com a mensagem *"O horário de fechamento deve ser posterior ao de abertura."*, que não descreve o limite de 24h.
3. **Mensagens de validação do cadastro fora do contrato.** As mensagens de `400 VALIDATION_ERROR` em `/auth/register` (ex.: *"Informe o nome completo."*) são claras e em português, mas não estão listadas em `docs/api-contract.md`.
4. **Login não revela se o e-mail existe.** Senha errada e e-mail inexistente retornam a mesma resposta `401 INVALID_CREDENTIALS` (T-08 e T-09), evitando enumeração de contas.
5. **Filtros de quadras.** A API atende `?sport=` e `?q=` (T-14 a T-17). Desde o PR #12 o frontend filtra a lista no cliente; na tela, o filtro foi verificado em I-10 a I-12 (seção 5.3).
6. **Dados residuais.** Os dois usuários fictícios de teste permanecem no banco, pois o escopo não prevê exclusão de conta.
7. **Cold start.** A primeira requisição levou 30,7 s, dentro do aviso do README (até ~1 minuto); com a instância ativa, a mediana foi de 430 ms.
