# Guia de Código e Regras do Projeto (`AGENTS.md`) — ArenaHub Web

Este documento estabelece as regras arquiteturais, padrões de **Clean Code**, limites verificáveis e a estrutura de prompts que **toda pessoa desenvolvedora e ferramenta de IA** deve seguir no repositório `arennahub-web`.

---

## 1. Fontes de Verdade

Antes de gerar ou alterar código, consulte os documentos de contexto em `/docs`:
* **Histórias e critérios de aceite:** `docs/historias-escopo.md`
* **Contrato da API:** `docs/api-contract.md`
* **Decisões arquiteturais:** `docs/adrs/ADR-001-estilo-arquitetural.md` e `docs/adrs/ADR-002-adaptacao-prototipo-free-tier.md`
* **Diagramas C4:** `docs/c4/diagramas-c4.md`

> **Premissa de Conta Única:** Não existe coluna `role` em `users`. Qualquer usuário autenticado pode agendar horários em quadras (Modo Atleta) e cadastrar/gerenciar suas próprias quadras (Modo Proprietário). A posse de uma quadra é definida exclusivamente por `court.ownerId === user.id`.

---

## 2. Camadas da Arquitetura e Regra da Dependência

O projeto segue o estilo **Monolito em Camadas** (ADR-001) com inversão de dependência apontando sempre para o domínio.

### 2.1 Backend (`backend/src/modules/<modulo>/`)

Cada módulo (`auth`, `courts`, `bookings`) é dividido estritamente em quatro camadas:

| Camada | Pasta | O que pode fazer | O que é PROIBIDO |
| :--- | :--- | :--- | :--- |
| **Domain** | `domain/` | Entidades, Value Objects, invariantes de negócio, classes de erro de domínio e **interfaces** de repositório/serviço. | Importar `express`, `@prisma/client`, `zod`, `jsonwebtoken`, `bcryptjs` ou qualquer biblioteca de infraestrutura/HTTP. |
| **Application** | `application/` | Casos de uso (`*Service`) e DTOs. Orquestra regras usando as interfaces de `domain/`. | Importar `express` (`req`/`res`), `@prisma/client` ou escrever SQL. |
| **Infrastructure** | `infrastructure/` | Implementações concretas (`Prisma*Repository`), mappers de banco, hash de senha (`bcryptjs`) e JWT. | Conter regras de negócio HTTP ou acoplamento com `req`/`res`. |
| **Presentation** | `presentation/` | `*Controller`, rotas Express e schemas de validação `zod`. Faz parse da entrada HTTP, chama `application/` e retorna status/JSON. | Conter regra de negócio, queries Prisma/SQL ou lógica de persistência. |

> **Regra adicional de roteamento Express:** Rotas estáticas (ex.: `GET /courts/mine`) devem ser registradas **antes** de rotas com parâmetros dinâmicos (ex.: `GET /courts/:id`).

### 2.2 Frontend (`frontend/src/`)

| Camada | Pasta | Responsabilidade | Restrição |
| :--- | :--- | :--- | :--- |
| **Services** | `services/` | **Única camada autorizada a chamar `fetch`/HTTP**, lendo `import.meta.env.VITE_API_URL` e enviando `Authorization: Bearer <token>`. | Não renderizar UI nem manipular estado de componentes. |
| **Context & Types** | `context/`, `types/` | `AuthContext`, `AppModeContext` (`athlete \| owner`) e contratos TypeScript espelhando `docs/api-contract.md`. | Sem chamadas `fetch` diretas fora de `services/`. |
| **Pages & Components** | `pages/`, `components/` | Telas e componentes reutilizáveis com acessibilidade (`<label htmlFor>`, foco visível via teclado, contraste AA) e estados obrigatórios (*loading* com aviso de *cold start* >3s, *erro* com `role="alert"` e *empty state*). | **Proibido** chamar `fetch` diretamente em páginas ou componentes. |

---

## 3. Convenções de Nomes

* **Código e identificadores em inglês:** variáveis e funções em `camelCase`; classes, interfaces, types e componentes React em `PascalCase`; constantes globais e códigos de erro em `UPPER_SNAKE_CASE`.
* **Banco de dados (PostgreSQL/Prisma):** tabelas e colunas no banco em `snake_case` via `@@map` e `@map` (ex.: `price_per_hour_in_cents`), mapeadas para propriedades `camelCase` no TypeScript.
* **Nomes do domínio:** usar o vocabulário exato do projeto (`user`, `court`, `booking`, `openingHour`, `closingHour`, `pricePerHourInCents`, `sport`, `ownerId`). Evitar abreviações obscuras (`usr`, `dt`, `qtd`, `resData`).
* **DTOs e contratos de transferência:** objetos de transferência de dados (seja de entrada, saída ou persistência) devem terminar obrigatoriamente com o sufixo `DTO` em maiúsculo (ex.: `RegisterInputDTO`, `AuthResponseDTO`, `PublicUserDTO`, `CreateUserDTO`).
* **Mensagens para o usuário:** todos os textos de interface e mensagens de erro da API devem estar em **português**, idênticos aos definidos em `docs/api-contract.md`.

---

## 4. Limites de Tamanho, Parâmetros e Complexidade

Estes limites são verificados automaticamente pelo **ESLint** e pelo **Prettier**:

* **Tamanho de função (`.ts`):** máximo **50 linhas úteis** (excluindo linhas em branco e comentários).
* **Tamanho de componente React (`.tsx`):** máximo **120 linhas úteis** (extrair subcomponentes ou hooks se ultrapassar).
* **Quantidade de parâmetros:** máximo **4 parâmetros** em funções `.ts` e **3 parâmetros** em componentes/funções `.tsx`. Acima disso, agrupar em um objeto/DTO tipado.
* **Complexidade ciclomática (`complexity`):** máximo **10** no backend e arquivos `.ts`; máximo **12** em componentes `.tsx`.
* **Profundidade de aninhamento (`max-depth`):** máximo **3** níveis. Preferir *early returns* (*guard clauses*) em vez de `if/else` aninhados.
* **Tipagem estrita:** `strict: true` no TypeScript e **proibido** `any` explícito (`@typescript-eslint/no-explicit-any: error`).
* **Logs:** proibido `console.log` no backend; usar `console.info`, `console.warn` ou `console.error` sem expor segredos ou dados pessoais.

---

## 5. Tratamento de Erros

* **Backend:**
  * Erros de negócio devem estender uma classe base de erro de domínio (ex.: `DomainError` com `code`, `message` e `statusCode`).
  * Um middleware global de erro no Express converte todos os erros para o formato padrão do contrato:
    ```json
    {
      "error": {
        "code": "SLOT_UNAVAILABLE",
        "message": "Este horário já foi reservado."
      }
    }
    ```
  * **Proibido:** blocos `catch` vazios, `catch` genérico que mascare erro inesperado como `400`, ou retorno de stack trace em produção.
* **Frontend:**
  * Todo serviço captura falhas de rede/HTTP e retorna mensagens claras ao usuário.
  * Toda tela deve tratar explicitamente **Carregamento**, **Erro** (com ação de tentar novamente) e **Lista Vazia (*Empty State*)**.

---

## 6. Regras de Comentários

* Escreva código autoexplicativo com nomes claros em vez de comentários redundantes.
* Comente apenas o **porquê** de decisões não óbvias, invariantes críticas ou ordem obrigatória de execução (ex.: ordem de rotas no Express ou trava ACID de concorrência).
* **Proibido** deixar código comentado ou `TODO` órfão no repositório.

---

## 7. Exigência de Testes e Qualidade

* **Backend:** toda história/endpoint implementado na Etapa 5 deve vir acompanhado de:
  * **Testes unitários** das regras de `domain/` e `application/` (usando repositórios *in-memory* / dublês).
  * **Testes de integração** dos endpoints HTTP cobrindo o fluxo feliz e os erros previstos no contrato (`400`, `401`, `403`, `404`, `409`, `422`).
* **Checklist obrigatório antes de cada commit:**
  1. `npm run format:check` sem divergências;
  2. `npm run lint` com **0 erros e 0 warnings**;
  3. `npm test` passando integralmente (quando houver suíte configurada);
  4. `npm run build` compilando sem erros.

---

## 8. Segurança, Segredos e Dependências

* **Segredos:** nunca colar senhas, tokens JWT, chaves ou `DATABASE_URL` reais em código, commits ou prompts de IA. Use apenas `.env.example` com placeholders.
* **Dados de teste:** usar apenas dados fictícios nos seeds e testes.
* **Dependências:** antes de instalar qualquer pacote sugerido por IA, confirmar que ele existe no npm, é mantido e não duplica algo já presente no projeto.

---

## 9. Estrutura Fixa de Prompt do Projeto

Sempre que pedir código à IA (em chat, editor ou agente), utilize este template para manter coerência com o projeto e economizar contexto:

```markdown
[CONTEXTO]
- História / Etapa: (ex.: HU-03 — Agendamento de Horário / Etapa 5)
- Arquivos de referência: docs/api-contract.md, docs/historias-escopo.md, AGENTS.md
- Módulo e camada alvo: (ex.: backend/src/modules/bookings/application)

[TAREFA]
- Implemente apenas (descrever 1 endpoint, 1 caso de uso ou 1 tela/componente específico).

[CRITÉRIOS DE QUALIDADE]
- Seguir estritamente as camadas e limites do AGENTS.md (funções <= 50 linhas, max 4 parâmetros, complexidade <= 10, max-depth <= 3, sem `any`).
- Incluir testes unitários/integração (no backend) ou estados de loading/erro/empty e acessibilidade (no frontend).
- Retornar erros no formato `{ error: { code, message } }` conforme docs/api-contract.md.

[RESTRIÇÕES]
- Não instalar novas dependências sem solicitação explícita.
- Não colocar regra de negócio ou Prisma/SQL em controllers; não usar `fetch` fora de `frontend/src/services/`.
- Não incluir segredos, tokens ou dados reais.

[FORMATO DE SAÍDA]
- Liste apenas os arquivos criados/alterados e os comandos executados para validar (`format:check`, `lint`, `test`, `build`).
```
