# Plano de Implementação do Protótipo — ArenaHub Web

**Disciplina:** Tópicos em Sistemas de Informação (TSI 2026.2)  
**Professor:** Patrick Brito  
**Atividade:** Da Arquitetura ao Protótipo Implantado com Apoio de IA  
**Equipe:** Anderson da Silva Passos, Francisco Colatino de Lima, Jonatas Duarte Vital Leite, Rayane Quézia Lima Duarte, Thallys Asafe Ribeiro de Alcântara  

---

## 1. Visão Geral e Contexto

Este documento define o **plano de implementação unificado** do protótipo web do **ArenaHub** — sistema de cadastro de quadras esportivas e agendamento de horários.

O plano baseia-se em:
1. **O pacote de contexto padronizado em `/docs`:** histórias priorizadas (`historias-escopo.md`), decisões arquiteturais (`adrs/`), diagramas C4 (`c4/diagramas-c4.md`) e contrato da API (`api-contract.md`).
2. **O modelo de domínio refinado:** entidades, invariantes de negócio, catálogo de quadras, fluxo Atleta/Proprietário e design system **Athletic Modernist**, implementados na stack web/relacional exigida pela disciplina.

### Stack e Infraestrutura (Planos Gratuitos)
* **Banco de Dados:** PostgreSQL no **Neon** (migrations versionadas e seeds via Prisma ORM).
* **Backend:** **Node.js 20 + TypeScript + Express + Prisma** publicado no **Render** (monolito em camadas — ADR-001).
* **Frontend:** **React + TypeScript + Vite** publicado na **Vercel** (alinhado ao `Web app [React]` do C4 Nível 2).
* **Adaptação para Free Tier (base do ADR-002):** Redis, RabbitMQ e ELK ficam fora do protótipo inicial. Fotos de quadra usam URL opcional (`imageUrl`) com fallback automático para gradiente temático da modalidade; a unicidade de reservas é garantida diretamente por transações ACID e constraint `UNIQUE` no PostgreSQL.

---

## 2. Escopo do Protótipo (5 Histórias "Must Have" + 1 "Should Have")

Para respeitar o recorte recomendado pela atividade (3 a 5 histórias prioritárias executáveis ponta a ponta), o escopo é organizado em **5 histórias obrigatórias (Must Have)** e **1 história complementar (Should Have — se der tempo)**:

| ID | Prioridade | História | Papel | Resumo do Fluxo |
| :--- | :--- | :--- | :--- | :--- |
| **HU-01** | **Must Have** | Cadastro e Login de Usuário | Visitante / Usuário | Criar conta com e-mail/senha, fazer login (JWT) e manter sessão autenticada. |
| **HU-02** | **Must Have** | Listagem de Quadras e Horários Disponíveis | Atleta (Locatário) | Listar quadras (com filtro por modalidade/busca) e consultar grade horária disponível por data. |
| **HU-03** | **Must Have** | Agendamento de Horário em Quadra | Atleta (Locatário) | Reservar um slot livre de 1 hora, com validação de horário passado, expediente e bloqueio contra reserva duplicada. |
| **HU-04** | **Must Have** | Meus Agendamentos — Próximos e Passados (`US-021`) | Atleta (Locatário) | Visualizar reservas próprias separadas em **Próximos** (ordem cronológica crescente) e **Passados** (histórico do mais recente ao mais antigo). |
| **HU-05** | **Must Have** | Modo Proprietário: Cadastrar e Listar Minhas Quadras | Proprietário | Alternar para o Modo Proprietário, visualizar quadras cadastradas por si e adicionar novas quadras. |
| **HU-06** | *Should Have* *(se der tempo)* | Modo Proprietário: Editar/Excluir Quadra | Proprietário | Editar dados (nome, modalidade, endereço, valor, horários, URL da foto) ou remover quadras próprias. |

> **Observação sobre os Seeds (Etapa 4):** Além do cadastro dinâmico na HU-05, o banco no Neon será populado via `prisma/seed.ts` com 2 contas de demonstração e 6 quadras iniciais de Maceió (reaproveitadas do catálogo do ArenaHub), garantindo que a avaliação e os testes funcionem imediatamente após o deploy.

---

## 3. Critérios de Aceitação e Regras de Negócio

### HU-01 — Cadastro e Login de Usuário
* **CA-01.1:** O cadastro exige `fullName` (não vazio), `email` (formato válido e único) e `password` (mínimo 8 caracteres, contendo ao menos 1 letra e 1 número).
* **CA-01.2:** A senha nunca é armazenada em texto puro (usar hash seguro com salt, ex.: `bcrypt` ou `scrypt`/`pbkdf2`).
* **CA-01.3:** Não há separação de tipos de conta no cadastro: qualquer usuário cadastrado pode atuar como atleta (agendando horários) e como proprietário (cadastrando suas próprias quadras). A alternância entre **Modo Atleta** e **Modo Proprietário** é puramente contextual na interface, e as quadras pertencem ao usuário via `ownerId`.
* **CA-01.4:** O login retorna um token JWT e os dados públicos do usuário (`id`, `fullName`, `email`).
* **CA-01.5 (LGPD):** Guardar apenas os dados mínimos necessários (sem CPF obrigatório nem dados sensíveis reais no protótipo).
* **Erros esperados:** `400/422` para dados inválidos, `409` (`Este e-mail já está cadastrado.`), `401` (`E-mail ou senha incorretos.`).

### HU-02 — Listagem de Quadras e Horários Disponíveis
* **CA-02.1:** Listar todas as quadras cadastradas exibindo: nome, modalidade (`FUTSAL`, `SOCIETY`, `VOLLEYBALL`, `BEACH_TENNIS`, `BASKETBALL`), endereço, preço formatado em reais (`R$ 120,00/h`), horário de funcionamento e foto (ou gradiente da modalidade se `imageUrl` estiver vazia/indisponível).
* **CA-02.2:** Permitir filtrar quadras por modalidade e buscar por nome/endereço.
* **CA-02.3 (Decisão D-01 — Granularidade de 1h):** Ao escolher uma quadra e uma data (`YYYY-MM-DD`), o backend gera a grade de slots de 1 hora entre `openingHour` e `closingHour - 1` (ex.: `08:00` até `21:00` se fecha às 22h).
* **CA-02.4:** Cada slot informa `start`, `end`, `label` (`"19:00"`) e `isAvailable` (`false` se o horário já passou **ou** se já existe reserva confirmada naquele horário).

### HU-03 — Agendamento de Horário em Quadra
* **CA-03.1:** Apenas usuários autenticados podem criar uma reserva informando `courtId` e `start` (data/hora cheia de início, duração fixa de 1 hora).
* **CA-03.2:** Recusar reserva em horário no passado (`422` — `Escolha um horário que ainda não passou.`).
* **CA-03.3:** Recusar reserva fora do expediente da quadra (`start.hour < openingHour` ou `start.hour >= closingHour`, `422` — `A quadra não abre neste horário.`).
* **CA-03.4:** Recusar reserva se o slot já estiver ocupado (`409` — `Este horário já foi reservado.`).
* **CA-03.5 (Garantia ACID):** Além da verificação no `Service`, a tabela `bookings` possui constraint `UNIQUE (court_id, start)` no PostgreSQL, impedindo *double booking* em requisições concorrentes.

### HU-04 — Meus Agendamentos (Próximos e Passados — `US-021`)
* **CA-04.1:** Retornar todas as reservas do usuário autenticado já enriquecidas com os dados da quadra (`court`) e a flag `isPast` (`booking.end < now`).
* **CA-04.2:** Separar a visualização no frontend em duas abas/seções:
  * **Próximos (`!isPast`):** ordenados cronologicamente do mais próximo para o mais distante (atendendo diretamente à `US-021`).
  * **Passados (`isPast`):** ordenados do mais recente para o mais antigo.
* **CA-04.3:** Exibir em cada card: nome da quadra, modalidade, endereço, data, intervalo de horário (`19:00 – 20:00`) e valor.
* **CA-04.4:** Exibir estado vazio informativo (*empty state*) quando não houver agendamentos na aba selecionada, com atalho para explorar quadras.

### HU-05 — Modo Proprietário: Cadastrar e Listar Minhas Quadras
* **CA-05.1:** Permitir alternar entre **Modo Atleta** e **Modo Proprietário** na navegação principal (espelhando o `AppMode` do ArenaHub).
* **CA-05.2:** No Modo Proprietário, exibir apenas as quadras cujo `ownerId` corresponde ao usuário autenticado (`GET /courts/mine`).
* **CA-05.3:** Permitir cadastrar nova quadra validando todas as invariantes de domínio:
  * `name` não vazio (`Informe um nome válido para a quadra.`);
  * `address` não vazio (`Informe o endereço da quadra.`);
  * `sport` dentro do enum válido;
  * `pricePerHourInCents > 0` (`O valor por hora deve ser maior que zero.`);
  * `0 <= openingHour < closingHour <= 24` (`O horário de fechamento deve ser posterior ao de abertura.`);
  * `imageUrl` opcional (string vazia é válida).
* **CA-05.4:** Quadra recém-cadastrada aparece imediatamente tanto em "Minhas Quadras" quanto no catálogo público do Modo Atleta.

### HU-06 *(Should Have — Se der tempo)* — Editar e Excluir Quadra
* **CA-06.1:** Apenas o proprietário da quadra (`court.ownerId === authenticatedUser.id`) pode atualizá-la (`PUT /courts/:id`) ou excluí-la (`DELETE /courts/:id`).
* **CA-06.2:** Tentativa de edição/exclusão por outro usuário retorna `403 Forbidden` (`Você só pode gerenciar quadras que você mesmo cadastrou.`).
* **CA-06.3:** A edição aplica exatamente as mesmas invariantes da criação.

---

## 4. Modelo de Dados Preliminar (PostgreSQL / Prisma)

O esquema é enxuto, normalizado e mapeia diretamente as entidades do domínio (`Usuario`, `Campo/Quadra`, `Agendamento/Reserva`):

| Tabela | Colunas Principais | Restrições / Índices |
| :--- | :--- | :--- |
| **`users`** | `id` (UUID PK), `full_name`, `email`, `password_hash`, `created_at` | `UNIQUE(email)` |
| **`courts`** | `id` (UUID/String PK), `owner_id` (FK → `users.id`), `name`, `sport` (Enum), `address`, `price_per_hour_in_cents` (Int), `image_url`, `opening_hour` (Int, default 8), `closing_hour` (Int, default 22), `created_at`, `updated_at` | `INDEX(owner_id)`, `INDEX(sport)`, `CHECK(price > 0)`, `CHECK(opening_hour < closing_hour)` |
| **`bookings`** | `id` (UUID PK), `court_id` (FK → `courts.id` ON DELETE CASCADE), `user_id` (FK → `users.id`), `start` (Timestamptz), `duration_minutes` (Int, default 60), `created_at` | **`UNIQUE(court_id, start)`**, `INDEX(user_id, start)` |

### Dados Fictícios para `prisma/seed.ts` (Etapa 4)
* **Usuários de demonstração** (senhas gravadas com hash):
  * `usuario1@arenahub.com` / `arena2026` (cadastrou quadras de exemplo e possui agendamentos)
  * `usuario2@arenahub.com` / `arena2026` (usuário para testes de novos agendamentos e concorrência)
* **6 Quadras de demonstração (Maceió)** associadas ao primeiro usuário (com imagens CC do Wikimedia Commons atribuídas no README):
  1. **Arena Jatiúca** (`SOCIETY`, R$ 120,00/h, 08h–22h)
  2. **Quadra Pajuçara** (`FUTSAL`, R$ 90,00/h, 08h–22h)
  3. **Beach Club Ponta Verde** (`BEACH_TENNIS`, R$ 80,00/h, 06h–20h)
  4. **Ginásio Farol** (`BASKETBALL`, R$ 70,00/h, 08h–22h)
  5. **Arena Benedito Bentes** (`VOLLEYBALL`, R$ 60,00/h, 08h–22h)
  6. **Society Cruz das Almas** (`SOCIETY`, R$ 110,00/h, 08h–23h)
* **2 Reservas de exemplo** para `usuario1@arenahub.com`: 1 futura (amanhã às 19h) e 1 passada (ontem às 18h), permitindo validar imediatamente as abas **Próximos** e **Passados**.

---

## 5. Arquitetura do Repositório e Contrato da API

### 5.1 Estrutura de Pastas (Aderente ao ADR-001 e C4)
```text
arennahub-web/
├── AGENTS.md                        # Etapa 3: Guia de código e regras de camadas para a IA
├── README.md                        # Setup, links Vercel/Render, cold start e créditos de imagens
├── docs/
│   ├── plano-de-implementacao.md    # Este documento
│   ├── historias-escopo.md          # Histórias detalhadas para contexto direto da IA
│   ├── api-contract.md              # Contrato detalhado (payloads, status codes e erros)
│   ├── der.md                       # Etapa 4: Diagrama Entidade-Relacionamento (Mermaid)
│   ├── registro-ia.md               # Tabela de registro de uso de IA (Apêndice)
│   └── adrs/
│       ├── ADR-001-monolito-em-camadas.md
│       └── ADR-002-adaptacao-prototipo-free-tier.md
├── backend/                         # Node.js 20 + TypeScript + Express + Prisma (Render)
│   ├── .env.example
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── src/
│   │   ├── app.ts                   # Express, CORS, middleware de erro centralizado
│   │   ├── server.ts                # Leitura de env e bootstrap HTTP
│   │   ├── shared/                  # AppError/DomainErrors, authMiddleware (JWT), prismaClient
│   │   └── modules/
│   │       ├── auth/                # domain/ application/ infrastructure/ presentation/
│   │       ├── courts/              # domain/ application/ infrastructure/ presentation/
│   │       └── bookings/            # domain/ application/ infrastructure/ presentation/
│   └── tests/                       # Testes unitários (domain/application) e de integração (rotas)
└── frontend/                        # React + TypeScript + Vite (Vercel)
    ├── .env.example
    └── src/
        ├── styles/                  # Tokens Athletic Modernist (#006948, #F8F9FF, Plus Jakarta Sans)
        ├── services/                # Única camada que chama a API (VITE_API_URL + Bearer token)
        ├── context/                 # AuthContext e AppModeContext (athlete | owner)
        ├── components/              # Navbar, CourtCard, SlotGrid, LoadingColdStart, EmptyState, ErrorBanner
        └── pages/                   # Login, Register, CourtsList, CourtDetail, MyBookings, MyCourts, CourtForm
```

> **Regra de ouro das camadas (verificada na revisão de código):**
> * `presentation` (controllers/rotas): apenas parse/validação HTTP (Zod) e chamada ao `Service`. Zero regra de negócio e zero SQL/Prisma.
> * `application` (services/use cases): orquestra casos de uso usando interfaces de repositório. Zero dependência de `req`/`res` do Express.
> * `domain`: entidades, invariantes e tipos de erro puros. Zero import de Express ou Prisma.
> * `infrastructure`: implementações Prisma dos repositórios e adapters (hash de senha, JWT).

### 5.2 Contrato Preliminar de Endpoints

| Método | Rota | Auth | História | Descrição |
| :--- | :--- | :---: | :--- | :--- |
| `GET` | `/health` | Pública | Etapa 2 | Verifica API e executa `SELECT 1` no Neon (`{ api: "ok", db: "ok" }`) |
| `POST` | `/auth/register` | Pública | HU-01 | Cria usuário e retorna `{ token, user }` (`201`) |
| `POST` | `/auth/login` | Pública | HU-01 | Autentica credenciais e retorna `{ token, user }` (`200`) |
| `GET` | `/auth/me` | JWT | HU-01 | Retorna dados do usuário autenticado (`200`) |
| `GET` | `/courts` | Pública/JWT | HU-02 | Lista quadras com filtros opcionais `?sport=&q=` (`200`) |
| `GET` | `/courts/:id` | Pública/JWT | HU-02 | Detalhes de uma quadra específica (`200` / `404`) |
| `GET` | `/courts/:id/availability?date=YYYY-MM-DD` | Pública/JWT | HU-02 | Retorna slots de 1h do dia com `isAvailable` (`200`) |
| `POST` | `/bookings` | JWT | HU-03 | Cria reserva `{ courtId, start }` (`201` / `409` / `422`) |
| `GET` | `/bookings/me` | JWT | HU-04 | Lista reservas do usuário com `court` e `isPast` (`200`) |
| `GET` | `/courts/mine` | JWT | HU-05 | Lista quadras pertencentes ao usuário autenticado (`200`) |
| `POST` | `/courts` | JWT | HU-05 | Cadastra nova quadra vinculada ao `userId` do JWT (`201`) |
| `PUT` | `/courts/:id` | JWT (dono) | *HU-06* | Atualiza dados da própria quadra (`200` / `403` / `404`) |
| `DELETE` | `/courts/:id` | JWT (dono) | *HU-06* | Remove própria quadra (`204` / `403` / `404`) |

---

## 6. Identidade Visual e Diretrizes de Frontend (Etapa 6)

Reaproveitando o sistema **Athletic Modernist** do projeto:
* **Paleta de cores:** Primária `#006948` (hover/container `#00855D`, destaque `#85F8C4`), fundo `#F8F9FF`, cards `#FFFFFF`, superfícies suaves `#EFF4FF` / `#E5EEFF`, texto `#0B1C30`, erro `#BA1A1A`.
* **Tipografia:** **Plus Jakarta Sans** (Google Fonts — pesos 400, 600, 700, 800).
* **Fallback de imagem:** Se `imageUrl` for vazia ou der erro de carregamento, o card exibe um gradiente temático com ícone/badge da modalidade.
* **Estados obrigatórios em todas as telas:**
  * **Carregamento (*Cold Start* do Render):** mensagem amigável quando uma requisição demorar mais de ~3s (*"Conectando ao servidor... o primeiro acesso pode levar até 1 minuto"*).
  * **Erro:** banner claro com botão "Tentar novamente" e mensagens legíveis vindas da API.
  * **Lista vazia (*Empty State*):** orientação visual e ação sugerida.
* **Acessibilidade:** `<label htmlFor>` em todos os campos, foco visível via teclado, contraste AA (`#006948` / `#0B1C30` sobre `#FFFFFF`/`#F8F9FF`) e botões semânticos.

---

## 7. Roteiro Incremental nas 8 Etapas da Disciplina

1. **Etapa 1 — Pacote de Contexto (`/docs`) [Concluída]:** Histórias priorizadas (`historias-escopo.md`), `api-contract.md`, `adrs/ADR-001` e `ADR-002`, diagramas C4 (`c4/diagramas-c4.md`), pastas base (`/backend`, `/frontend`) e `README.md`.
2. **Etapa 2 — Esqueleto Ambulante [Concluída]:** PostgreSQL no Neon, backend mínimo com `GET /health` (`SELECT 1`) + CORS no Render (`https://arenahub-web.vercel.app`), página de status (`API OK · Banco OK`) na Vercel e `.env.example` nos dois lados.
3. **Etapa 3 — Guia de Código [Concluída]:** `AGENTS.md` criado na raiz com regras das 4 camadas, Clean Code, limites de tamanho/parâmetros/complexidade, template fixo de prompt e ESLint 9 + Prettier configurados e validados sem erros no backend e frontend.
4. **Etapa 4 — Banco de Dados [Concluída]:** `schema.prisma` modelado com `users`, `courts` e `bookings`, migration versionada com constraints `CHECK` aplicada no Neon, script `seed.ts` populando 2 contas demo, 6 quadras e 2 reservas de exemplo, e DER documentado em `docs/der.md`.
5. **Etapa 5 — Backend (um endpoint por vez com testes):**
   * Incremento 5.1: Módulo `auth` (`register`, `login`, `me`, JWT middleware) + testes.
   * Incremento 5.2: Módulo `courts` leitura (`GET /courts`, `GET /courts/:id`, `GET /courts/:id/availability`) + testes.
   * Incremento 5.3: Módulo `bookings` (`POST /bookings`, `GET /bookings/me`) + testes de conflito/horário passado.
   * Incremento 5.4: Módulo `courts` proprietário (`GET /courts/mine`, `POST /courts`) + testes.
   * Incremento 5.5 *(se der tempo)*: `PUT /courts/:id` e `DELETE /courts/:id` + testes de autorização (`403`).
   * Documentação OpenAPI/Swagger conferida contra o código e deploy no Render.
6. **Etapa 6 — Frontend (uma tela por vez na Vercel):**
   * Incremento 6.1: Base visual (Athletic Modernist), camada `src/services/`, `AuthContext`, `AppModeContext` e páginas de Login/Cadastro (HU-01).
   * Incremento 6.2: Catálogo de Quadras com filtros + Tela de Detalhe/Grade de Horários e confirmação de Agendamento (HU-02 e HU-03).
   * Incremento 6.3: Tela "Meus Agendamentos" com abas **Próximos** e **Passados** (HU-04 / `US-021`).
   * Incremento 6.4: Alternador de Modo Proprietário + "Minhas Quadras" + Formulário de Cadastro de Quadra (HU-05).
   * Incremento 6.5 *(se der tempo)*: Edição e exclusão de quadra no Modo Proprietário (HU-06).
7. **Etapa 7 — Integração e Testes Ponta a Ponta:** Validar cada critério de aceite diretamente nas URLs públicas (Vercel → Render → Neon) e gerar relatório de testes.
8. **Etapa 8 — Retrospectiva e Registro de IA:** Consolidar `docs/registro-ia.md` (atualizado a cada etapa) e redigir o PDF de até 2 páginas respondendo às 6 perguntas críticas da atividade.
