# Diagrama Entidade-Relacionamento (DER) — ArenaHub Web

Este documento descreve o modelo de dados relacional do **ArenaHub Web** no PostgreSQL (Neon), derivado diretamente das histórias priorizadas em [historias-escopo.md](historias-escopo.md) e do modelo de domínio do [C4 Nível 4](c4/diagramas-c4.md).

---

## 1. Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        timestamptz created_at
        timestamptz updated_at
    }

    COURTS {
        varchar id PK
        uuid owner_id FK
        varchar name
        sport sport
        varchar address
        int price_per_hour_in_cents
        varchar image_url
        int opening_hour
        int closing_hour
        timestamptz created_at
        timestamptz updated_at
    }

    BOOKINGS {
        uuid id PK
        varchar court_id FK
        uuid user_id FK
        timestamptz start UK
        int duration_minutes
        timestamptz created_at
    }

    USERS ||--o{ COURTS : "cadastra (owner_id)"
    USERS ||--o{ BOOKINGS : "agenda (user_id)"
    COURTS ||--o{ BOOKINGS : "recebe (court_id)"
```

> **Nota sobre `BOOKINGS`:** A chave única composta é `UNIQUE (court_id, start)`, garantindo no nível do banco de dados que duas reservas não ocupem o mesmo horário na mesma quadra.

---

## 2. Matriz de Rastreabilidade (Histórias × Banco de Dados)

| História | Operações de Leitura / Escrita | Tabelas e Colunas Envolvidas |
| :--- | :--- | :--- |
| **HU-01** (Cadastro e Login) | Inserir usuário; buscar por e-mail; consultar perfil | `users (id, full_name, email, password_hash, created_at)` |
| **HU-02** (Listagem e Horários) | Listar/filtrar quadras por modalidade ou texto; calcular grade de slots livres do dia | `courts (id, name, sport, address, price_per_hour_in_cents, image_url, opening_hour, closing_hour)` + `bookings (court_id, start)` |
| **HU-03** (Agendamento de Horário) | Validar janela de funcionamento e inserir reserva atômica | `courts (opening_hour, closing_hour)` + `bookings (id, court_id, user_id, start, duration_minutes)` |
| **HU-04** (Meus Agendamentos) | Consultar reservas do usuário com dados da quadra para separar próximos e passados | `bookings (user_id, start, duration_minutes)` JOIN `courts (id, name, sport, address, price_per_hour_in_cents, image_url)` |
| **HU-05** (Modo Proprietário: Cadastrar/Listar) | Inserir quadra vinculada ao `owner_id` e listar quadras do usuário | `courts (id, owner_id, name, sport, address, price_per_hour_in_cents, image_url, opening_hour, closing_hour)` |
| **HU-06** (Editar/Excluir Quadra) | Validar posse (`owner_id`) e atualizar ou remover registro | `courts (id, owner_id, ...)` |

> **Por que não há tabela `time_slots`?** Pela decisão de granularidade de 1 hora (`opening_hour` até `closing_hour - 1`), os slots disponíveis de uma quadra em um dia são determinísticos e gerados em memória a partir de `courts.opening_hour`, `courts.closing_hour` e dos registros existentes em `bookings` para aquele `court_id` e data — evitando milhões de linhas pré-alocadas no banco gratuito.

---

## 3. Justificativas das Decisões e Conformidade LGPD

1. **Conta única sem coluna `role`:**
   * A tabela `users` não armazena papel (`PLAYER`/`OWNER`), pois todo usuário autenticado pode tanto agendar horários quanto cadastrar suas próprias quadras. A autorização de edição/exclusão é decidida diretamente por `courts.owner_id === user.id`.
2. **Minimização de dados pessoais (LGPD):**
   * Apenas `full_name`, `email` e `password_hash` são armazenados. Dados sensíveis ou não exigidos pelas histórias do protótipo (como CPF, telefone ou endereço residencial do usuário) foram omitidos.
   * Senhas são armazenadas exclusivamente como hash `bcrypt` com salt.
3. **Valores monetários em centavos (`price_per_hour_in_cents`):**
   * Uso de `INTEGER` em centavos evita erros de arredondamento de ponto flutuante (`FLOAT`/`DOUBLE`).
4. **Restrições `CHECK` no PostgreSQL:**
   * `courts_price_positive_chk`: garante `price_per_hour_in_cents > 0`.
   * `courts_operating_hours_chk`: garante `0 <= opening_hour < closing_hour <= 24`.
   * `bookings_duration_minutes_chk`: garante granularidade fixa de 60 minutos no protótipo.
5. **Índices planejados para consultas críticas:**
   * `UNIQUE (court_id, start)` em `bookings`: atende a checagem de disponibilidade diária (`HU-02`) e bloqueia *double booking* (`HU-03`).
   * `INDEX (user_id, start)` em `bookings`: acelera a consulta cronológica de "Meus Agendamentos" (`HU-04`).
   * `INDEX (owner_id)` e `INDEX (sport)` em `courts`: aceleram "Minhas Quadras" (`HU-05`) e filtro por modalidade (`HU-02`).

---

## 4. Lista de Riscos e Mitigações

| Risco | Impacto | Mitigação Aplicada |
| :--- | :--- | :--- |
| **Concorrência de reservas simultâneas (*race condition*)** | Dois atletas reservarem o mesmo horário ao mesmo tempo | Constraint `UNIQUE (court_id, start)` no PostgreSQL; o backend traduz o erro de violação (`P2002`) para HTTP `409 Conflict` (`SLOT_UNAVAILABLE`). |
| **Divergência de fuso horário entre cliente e servidor** | Horários de abertura/fechamento deslocados | Colunas `start` e timestamps em `TIMESTAMPTZ` (UTC); validação de horário cheio no backend. |
| **Exclusão em cascata de quadra com histórico** | `ON DELETE CASCADE` em `bookings.court_id` apaga reservas passadas da quadra removida | Aceitável no protótipo para `HU-06`; em evolução futura para auditoria financeira, substituir por *soft delete* (`archived_at`). |
| **Alteração de preço da quadra após reserva** | Histórico exibir valor atualizado em vez do valor contratado | Aceitável no MVP sem pagamento real; para cobrança futura, adicionar `price_in_cents_snapshot` em `bookings`. |
| **Degradação da busca textual (`ILIKE`) em grande escala** | Lentidão caso o catálogo cresça para dezenas de milhares de quadras | Índices trigram (`pg_trgm`) podem ser adicionados via nova migration sem alterar o código da aplicação. |
