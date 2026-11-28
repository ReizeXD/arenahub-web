# Histórias de Usuário do Escopo — ArenaHub Web

Este documento consolida as histórias priorizadas para o protótipo funcional do **ArenaHub Web**, seus critérios de aceitação verificáveis e as regras de negócio associadas.

> **Premissa de Conta Única:** Não há distinção de perfil/papel no cadastro (`users` não possui coluna `role`). Qualquer usuário autenticado pode atuar como **Atleta** (buscar quadras e agendar horários) e como **Proprietário** (cadastrar e gerenciar suas próprias quadras). A posse de uma quadra é determinada exclusivamente por `court.ownerId === user.id`.

---

## Resumo do Escopo

| ID | Prioridade | Título | Fluxo Principal |
| :--- | :--- | :--- | :--- |
| **HU-01** | Must Have | Cadastro e Login de Usuário | Criar conta, autenticar com JWT e consultar sessão atual |
| **HU-02** | Must Have | Listagem de Quadras e Horários Disponíveis | Listar/filtrar quadras e consultar grade horária por data |
| **HU-03** | Must Have | Agendamento de Horário em Quadra | Reservar um slot livre de 1 hora com garantia contra conflito |
| **HU-04** | Must Have | Meus Agendamentos (Próximos e Passados) | Visualizar reservas futuras e histórico passado do usuário |
| **HU-05** | Must Have | Modo Proprietário: Cadastrar e Listar Minhas Quadras | Alternar modo na UI, listar quadras próprias e cadastrar nova quadra |
| **HU-06** | Should Have | Modo Proprietário: Editar e Excluir Quadra | Atualizar ou remover quadras cadastradas pelo próprio usuário |

---

## Detalhamento das Histórias

### HU-01 — Cadastro e Login de Usuário
**Como** usuário do ArenaHub,  
**quero** criar minha conta com e-mail e senha e fazer login na plataforma,  
**para que** eu possa agendar horários em quadras e gerenciar meus próprios espaços esportivos.

**Critérios de Aceitação:**
* **CA-01.1:** O cadastro exige `fullName` (não vazio após trim), `email` (formato válido e único) e `password` (mínimo 8 caracteres, contendo ao menos 1 letra e 1 número).
* **CA-01.2:** A senha deve ser armazenada exclusivamente com hash seguro e salt (ex.: `bcrypt`), nunca em texto puro.
* **CA-01.3:** O login valida e-mail e senha e retorna um token JWT junto aos dados públicos do usuário (`id`, `fullName`, `email`).
* **CA-01.4 (LGPD):** Apenas `fullName`, `email` e `passwordHash` são persistidos; nenhum dado pessoal sensível adicional (como CPF) é exigido no protótipo.
* **CA-01.5:** E-mail duplicado no cadastro retorna `409 Conflict` (`Este e-mail já está cadastrado.`); credenciais inválidas no login retornam `401 Unauthorized` (`E-mail ou senha incorretos.`).

---

### HU-02 — Listagem de Quadras e Horários Disponíveis
**Como** atleta (locatário),  
**quero** visualizar as quadras cadastradas e consultar os horários disponíveis de uma quadra em uma data,  
**para que** eu possa escolher onde e quando jogar.

**Critérios de Aceitação:**
* **CA-02.1:** A listagem exibe nome, modalidade (`FUTSAL`, `SOCIETY`, `VOLLEYBALL`, `BEACH_TENNIS`, `BASKETBALL`), endereço, preço por hora formatado (`R$ 120,00`), horário de funcionamento (`openingHour`–`closingHour`) e foto (`imageUrl`, com fallback visual quando vazia ou indisponível).
* **CA-02.2:** A listagem permite filtrar por modalidade (`sport`) e buscar por texto em nome ou endereço (`q`).
* **CA-02.3 (Regra RN-01 — Granularidade de 1h):** Ao consultar a disponibilidade de uma quadra para uma data (`YYYY-MM-DD`), o sistema retorna slots contíguos de 1 hora iniciando em `openingHour` até `closingHour - 1`.
* **CA-02.4:** Cada slot informa `start` (ISO 8601), `end` (ISO 8601), `label` (`"HH:00"`) e `isAvailable` (`false` se o horário de início já passou em relação ao instante atual **ou** se já existir reserva para aquele `courtId` e `start`).

---

### HU-03 — Agendamento de Horário em Quadra
**Como** atleta (locatário) autenticado,  
**quero** reservar um horário disponível em uma quadra,  
**para que** o espaço fique garantido exclusivamente para o meu jogo naquele horário.

**Critérios de Aceitação:**
* **CA-03.1:** Apenas usuários autenticados (JWT válido) podem criar uma reserva informando `courtId` e `start` (data/hora cheia, duração fixa de 1 hora).
* **CA-03.2:** Se a quadra não existir, retornar `404 Not Found` (`Quadra não encontrada.`).
* **CA-03.3:** Se `start` for anterior ao momento atual, recusar com `422 Unprocessable Entity` (`Escolha um horário que ainda não passou.`).
* **CA-03.4:** Se a hora de `start` estiver fora do expediente (`hour < openingHour` ou `hour >= closingHour`) ou possuir minutos/segundos diferentes de zero, recusar com `422 Unprocessable Entity` (`A quadra não abre neste horário.`).
* **CA-03.5 (Garantia ACID / RN-02):** Se o horário já estiver reservado, recusar com `409 Conflict` (`Este horário já foi reservado.`). A unicidade é garantida no PostgreSQL pela constraint `UNIQUE (court_id, start)`.

---

### HU-04 — Meus Agendamentos (Próximos e Passados)
**Como** atleta (locatário) autenticado,  
**quero** visualizar minha lista de agendamentos futuros e passados,  
**para que** eu acompanhe meus próximos jogos e consulte meu histórico.

**Critérios de Aceitação:**
* **CA-04.1:** O endpoint retorna todas as reservas do usuário autenticado enriquecidas com os dados da quadra (`court`) e a propriedade booleana `isPast` (`booking.end < now`).
* **CA-04.2:** No frontend, a tela separa os agendamentos em duas abas:
  * **Próximos (`!isPast`):** ordenados cronologicamente do mais próximo para o mais distante.
  * **Passados (`isPast`):** ordenados do mais recente para o mais antigo.
* **CA-04.3:** Cada item exibe nome da quadra, modalidade, endereço, data, horário de início/fim (`19:00 – 20:00`) e valor da hora.
* **CA-04.4:** Quando não houver agendamentos na aba ativa, exibir estado vazio informativo (*empty state*) com atalho para explorar quadras.

---

### HU-05 — Modo Proprietário: Cadastrar e Listar Minhas Quadras
**Como** usuário autenticado no Modo Proprietário,  
**quero** cadastrar novas quadras e visualizar as quadras que pertencem a mim,  
**para que** outros atletas possam encontrá-las e agendar horários.

**Critérios de Aceitação:**
* **CA-05.1:** A interface permite alternar entre **Modo Atleta** e **Modo Proprietário** sem exigir novo login ou troca de conta.
* **CA-05.2:** No Modo Proprietário, a listagem exibe apenas quadras onde `court.ownerId === user.id`.
* **CA-05.3 (Invariantes de Quadra — RN-03):** O cadastro valida:
  * `name` obrigatório e não vazio (`Informe um nome válido para a quadra.`);
  * `address` obrigatório e não vazio (`Informe o endereço da quadra.`);
  * `sport` válido (`FUTSAL`, `SOCIETY`, `VOLLEYBALL`, `BEACH_TENNIS`, `BASKETBALL`);
  * `pricePerHourInCents` inteiro `> 0` (`O valor por hora deve ser maior que zero.`);
  * `0 <= openingHour < closingHour <= 24` (`O horário de fechamento deve ser posterior ao de abertura.`);
  * `imageUrl` opcional (string vazia é válida).
* **CA-05.4:** Após o cadastro, a quadra aparece imediatamente em "Minhas Quadras" e no catálogo geral do Modo Atleta.

---

### HU-06 *(Should Have)* — Modo Proprietário: Editar e Excluir Quadra
**Como** proprietário de uma quadra,  
**quero** editar suas informações ou excluí-la do catálogo,  
**para que** os dados e horários exibidos estejam sempre corretos.

**Critérios de Aceitação:**
* **CA-06.1:** Apenas o criador da quadra (`court.ownerId === user.id`) pode editá-la (`PUT /courts/:id`) ou excluí-la (`DELETE /courts/:id`).
* **CA-06.2:** Tentativa de alteração/exclusão por outro usuário retorna `403 Forbidden` (`Você só pode gerenciar quadras que você mesmo cadastrou.`).
* **CA-06.3:** A edição aplica as mesmas invariantes de validação da criação (`CA-05.3`).
