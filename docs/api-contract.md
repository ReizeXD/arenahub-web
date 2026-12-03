# Contrato da API — ArenaHub Web

**Base URL (local):** `http://localhost:3000`  
**Formato:** `application/json`  
**Autenticação:** `Authorization: Bearer <token_jwt>` nas rotas protegidas.

---

## Convenção de Erros

Todas as respostas de erro (`4xx` e `5xx`) seguem o formato padrão:

```json
{
  "error": {
    "code": "SLOT_UNAVAILABLE",
    "message": "Este horário já foi reservado."
  }
}
```

| Status HTTP | Significado | Exemplos de `code` |
| :---: | :--- | :--- |
| `400` | Requisição malformada / erro de validação de schema | `VALIDATION_ERROR` |
| `401` | Não autenticado ou credenciais inválidas | `UNAUTHORIZED`, `INVALID_CREDENTIALS` |
| `403` | Sem permissão para o recurso | `FORBIDDEN_COURT_ACTION` |
| `404` | Recurso não encontrado | `COURT_NOT_FOUND`, `USER_NOT_FOUND` |
| `409` | Conflito de estado ou unicidade | `EMAIL_ALREADY_IN_USE`, `SLOT_UNAVAILABLE` |
| `422` | Violação de regra de negócio de domínio | `SLOT_IN_THE_PAST`, `OUTSIDE_OPERATING_HOURS`, `INVALID_COURT_DATA` |
| `500` | Erro interno inesperado | `INTERNAL_SERVER_ERROR` |

---

## 1. Saúde da Aplicação (Etapa 2)

### `GET /health`
Verifica se a API está no ar e se o banco PostgreSQL (Neon) responde a `SELECT 1`.

* **Auth:** Pública
* **Resposta `200 OK`:**
```json
{
  "status": "ok",
  "api": "ok",
  "database": "ok"
}
```
* **Erro `503 Service Unavailable`** (caso o banco falhe):
```json
{
  "status": "error",
  "api": "ok",
  "database": "unavailable"
}
```

---

## 2. Autenticação (`/auth` — HU-01)

### `POST /auth/register`
Cria uma nova conta de usuário (conta única: pode agendar e cadastrar quadras).

* **Auth:** Pública
* **Body:**
```json
{
  "fullName": "Maria Silva",
  "email": "maria@exemplo.com",
  "password": "Senha123"
}
```
* **Validações:** `fullName` não vazio; `email` válido; `password` >= 8 chars com pelo menos 1 letra e 1 número.
* **Resposta `201 Created`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "fullName": "Maria Silva",
    "email": "maria@exemplo.com"
  }
}
```
* **Erros:** `400` (`VALIDATION_ERROR`), `409` (`EMAIL_ALREADY_IN_USE`: *"Este e-mail já está cadastrado."*).
* **Mensagens de `400` (`VALIDATION_ERROR`):** quando vários campos são inválidos, a resposta traz a mensagem do primeiro campo, na ordem da tabela.

| Campo | Situação | Mensagem |
| :--- | :--- | :--- |
| `fullName` | Ausente, vazio ou só espaços | *"Informe o nome completo."* |
| `email` | Ausente ou fora do formato de e-mail | *"Informe um e-mail válido."* |
| `password` | Ausente, com menos de 8 caracteres, sem letra ou sem número | *"A senha precisa ter ao menos 8 caracteres, com letra e número."* |
| Corpo | JSON malformado | *"JSON inválido na requisição."* |

---

### `POST /auth/login`
Autentica um usuário existente e retorna o JWT.

* **Auth:** Pública
* **Body:**
```json
{
  "email": "maria@exemplo.com",
  "password": "Senha123"
}
```
* **Resposta `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "fullName": "Maria Silva",
    "email": "maria@exemplo.com"
  }
}
```
* **Erros:** `400` (`VALIDATION_ERROR`), `401` (`INVALID_CREDENTIALS`: *"E-mail ou senha incorretos."*).
* **Mensagens de `400` (`VALIDATION_ERROR`):** `email` ausente ou fora do formato → *"Informe um e-mail válido."*; `password` ausente ou vazia → *"Informe a senha."*. E-mail inexistente e senha errada retornam a mesma resposta `401`, para não revelar quais e-mails têm conta.

---

### `GET /auth/me`
Retorna os dados do usuário autenticado pelo JWT.

* **Auth:** JWT obrigatório
* **Resposta `200 OK`:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "fullName": "Maria Silva",
    "email": "maria@exemplo.com"
  }
}
```
* **Erros:** `401` (`UNAUTHORIZED`).

---

## 3. Quadras (`/courts` — HU-02, HU-05, HU-06)

> **Nota de roteamento (Express):** A rota estática `GET /courts/mine` **deve** ser registrada antes de `GET /courts/:id`.

### `GET /courts`
Lista todas as quadras cadastradas, com filtros opcionais.

* **Auth:** Pública
* **Query Params (opcionais):**
  * `sport`: `FUTSAL | SOCIETY | VOLLEYBALL | BEACH_TENNIS | BASKETBALL`
  * `q`: texto de busca parcial (case-insensitive) em `name` ou `address`
* **Resposta `200 OK`:**
```json
{
  "courts": [
    {
      "id": "jatiuca",
      "ownerId": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Arena Jatiúca",
      "sport": "SOCIETY",
      "address": "Av. Álvaro Otacílio, 3000 — Jatiúca",
      "pricePerHourInCents": 12000,
      "imageUrl": "https://...",
      "openingHour": 8,
      "closingHour": 22
    }
  ]
}
```

---

### `GET /courts/mine`
Lista apenas as quadras cujo `ownerId` pertence ao usuário autenticado.

* **Auth:** JWT obrigatório
* **Resposta `200 OK`:** Mesmo formato de lista de `GET /courts`.
* **Erros:** `401` (`UNAUTHORIZED`).

---

### `GET /courts/:id`
Retorna os detalhes de uma quadra específica.

* **Auth:** Pública
* **Resposta `200 OK`:** Objeto único de quadra (`{ "court": { ... } }`).
* **Erros:** `404` (`COURT_NOT_FOUND`: *"Quadra não encontrada."*).

---

### `GET /courts/:id/availability`
Retorna os slots horários de 1 hora de uma quadra para uma data específica.

* **Auth:** Pública
* **Query Params:** `date=YYYY-MM-DD` (obrigatório; ex.: `2026-11-28`)
* **Resposta `200 OK`:**
```json
{
  "courtId": "jatiuca",
  "date": "2026-11-28",
  "slots": [
    {
      "start": "2026-11-28T08:00:00.000Z",
      "end": "2026-11-28T09:00:00.000Z",
      "label": "08:00",
      "isAvailable": false
    },
    {
      "start": "2026-11-28T19:00:00.000Z",
      "end": "2026-11-28T20:00:00.000Z",
      "label": "19:00",
      "isAvailable": true
    }
  ]
}
```
* **Erros:** `400` (data ausente/inválida), `404` (`COURT_NOT_FOUND`).

---

### `POST /courts`
Cadastra uma nova quadra vinculada ao usuário autenticado (`ownerId` extraído do JWT).

* **Auth:** JWT obrigatório
* **Body:**
```json
{
  "name": "Arena Ponta Verde",
  "sport": "SOCIETY",
  "address": "Rua Dep. José Lages, 500",
  "pricePerHourInCents": 13000,
  "imageUrl": "",
  "openingHour": 8,
  "closingHour": 22
}
```
* **Resposta `201 Created`:** `{ "court": { ... } }`
* **Erros:** `400` (`VALIDATION_ERROR`), `401` (`UNAUTHORIZED`), `422` (`INVALID_COURT_DATA`).
* **Validação por campo (`400` × `422`):** a camada de apresentação (Zod) rejeita campo ausente, vazio ou com tipo errado com `400 VALIDATION_ERROR`. A entidade de domínio rejeita valores bem formados que violam uma regra da quadra com `422 INVALID_COURT_DATA`. Quando vários campos são inválidos, a resposta traz a mensagem do primeiro campo, na ordem da tabela. Os erros `400` vêm antes dos `422`: a regra de domínio só roda depois que todos os campos passam no Zod.

| Campo | Situação | Status | `code` | Mensagem |
| :--- | :--- | :---: | :--- | :--- |
| `name` | Ausente, vazio, só espaços ou não texto | `400` | `VALIDATION_ERROR` | *"Informe um nome válido para a quadra."* |
| `sport` | Ausente ou fora da lista de modalidades | `400` | `VALIDATION_ERROR` | *"Modalidade esportiva inválida."* |
| `address` | Ausente, vazio, só espaços ou não texto | `400` | `VALIDATION_ERROR` | *"Informe o endereço da quadra."* |
| `pricePerHourInCents` | Ausente, não numérico ou não inteiro | `400` | `VALIDATION_ERROR` | *"O valor por hora deve ser maior que zero."* |
| `pricePerHourInCents` | Inteiro menor ou igual a zero | `422` | `INVALID_COURT_DATA` | *"O valor por hora deve ser maior que zero."* |
| `openingHour` | Ausente, não numérico ou não inteiro | `400` | `VALIDATION_ERROR` | *"Informe o horário de abertura."* |
| `closingHour` | Ausente, não numérico ou não inteiro | `400` | `VALIDATION_ERROR` | *"Informe o horário de fechamento."* |
| `openingHour` / `closingHour` | Inteiros fora de `0 <= openingHour < closingHour <= 24` | `422` | `INVALID_COURT_DATA` | *"O horário de fechamento deve ser posterior ao de abertura."* |
| Corpo | JSON malformado | `400` | `VALIDATION_ERROR` | *"JSON inválido na requisição."* |

> A mesma mensagem genérica de horário vale para `openingHour` negativo e para `closingHour` acima de 24. `imageUrl` é opcional (padrão `""`); se vier com tipo diferente de texto, a API retorna `400` com a mensagem padrão do Zod, em inglês.

---

### `PUT /courts/:id` *(Should Have — HU-06)*
Atualiza uma quadra existente (apenas o próprio `ownerId`).

* **Auth:** JWT obrigatório
* **Body:** Mesmos campos e mesma validação por campo do `POST /courts`.
* **Resposta `200 OK`:** `{ "court": { ... } }`
* **Erros:** `400`, `401`, `403` (`FORBIDDEN_COURT_ACTION`: *"Você só pode gerenciar quadras que você mesmo cadastrou."*), `404` (`COURT_NOT_FOUND`), `422`.

---

### `DELETE /courts/:id` *(Should Have — HU-06)*
Remove uma quadra existente (apenas o próprio `ownerId`).

* **Auth:** JWT obrigatório
* **Resposta `204 No Content`**
* **Erros:** `401`, `403` (`FORBIDDEN_COURT_ACTION`), `404` (`COURT_NOT_FOUND`).

---

## 4. Agendamentos (`/bookings` — HU-03, HU-04)

### `POST /bookings`
Cria uma reserva de 1 hora em uma quadra para o usuário autenticado.

* **Auth:** JWT obrigatório
* **Body:**
```json
{
  "courtId": "jatiuca",
  "start": "2026-11-28T19:00:00.000Z"
}
```
* **Resposta `201 Created`:**
```json
{
  "booking": {
    "id": "a1b2c3d4-...",
    "courtId": "jatiuca",
    "userId": "550e8400-...",
    "start": "2026-11-28T19:00:00.000Z",
    "end": "2026-11-28T20:00:00.000Z",
    "durationMinutes": 60
  }
}
```
* **Erros:**
  * `400` (`VALIDATION_ERROR`)
  * `401` (`UNAUTHORIZED`)
  * `404` (`COURT_NOT_FOUND`)
  * `409` (`SLOT_UNAVAILABLE`: *"Este horário já foi reservado."*)
  * `422` (`SLOT_IN_THE_PAST`: *"Escolha um horário que ainda não passou."*)
  * `422` (`OUTSIDE_OPERATING_HOURS`: *"A quadra não abre neste horário."*)

---

### `GET /bookings/me`
Lista todas as reservas do usuário autenticado, enriquecidas com os dados da quadra e a indicação `isPast`.

* **Auth:** JWT obrigatório
* **Resposta `200 OK`:**
```json
{
  "bookings": [
    {
      "id": "a1b2c3d4-...",
      "courtId": "jatiuca",
      "userId": "550e8400-...",
      "start": "2026-11-28T19:00:00.000Z",
      "end": "2026-11-28T20:00:00.000Z",
      "durationMinutes": 60,
      "isPast": false,
      "court": {
        "id": "jatiuca",
        "name": "Arena Jatiúca",
        "sport": "SOCIETY",
        "address": "Av. Álvaro Otacílio, 3000 — Jatiúca",
        "pricePerHourInCents": 12000,
        "imageUrl": "https://..."
      }
    }
  ]
}
```
* **Erros:** `401` (`UNAUTHORIZED`).
