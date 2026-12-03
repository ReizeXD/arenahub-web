# ArenaHub Web

Protótipo funcional de cadastro de quadras esportivas e agendamento de horários, desenvolvido na disciplina **Tópicos em Sistemas de Informação (TSI 2026.2)**.

## Stack Tecnológica

* **Frontend:** React + TypeScript + Vite (hospedado na **Vercel**)
* **Backend:** Node.js 20 + TypeScript + Express + Prisma ORM (hospedado no **Render**)
* **Banco de Dados:** PostgreSQL (hospedado no **Neon**)

## Estrutura do Repositório

```text
arennahub-web/
├── docs/          # Pacote de contexto (histórias, ADRs, diagramas C4, contrato da API, plano e registro de IA)
├── backend/       # API REST em monolito em camadas (Presentation, Application, Domain, Infrastructure)
├── frontend/      # Aplicação web React (Athletic Modernist)
└── README.md
```

## Pacote de Contexto (`/docs`)

* [Plano de Implementação](docs/plano-de-implementacao.md)
* [Histórias de Usuário do Escopo](docs/historias-escopo.md)
* [Contrato da API](docs/api-contract.md)
* [Especificação OpenAPI 3.0](docs/openapi.yaml)
* [Diagrama Entidade-Relacionamento (DER)](docs/der.md)
* [Diagramas C4](docs/c4/diagramas-c4.md)
* [ADR-001: Estilo Arquitetural em Monolito em Camadas](docs/adrs/ADR-001-estilo-arquitetural.md)
* [ADR-002: Adaptação de Infraestrutura para Planos Gratuitos](docs/adrs/ADR-002-adaptacao-prototipo-free-tier.md)
* [Relatório de Testes Ponta a Ponta](docs/relatorio-testes.md)
* [Registro de Uso de IA](docs/registro-ia.md)
* [Retrospectiva Crítica de Uso de IA (PDF)](docs/retrospectiva.pdf)

## URLs Publicadas

* **Frontend (Vercel):** https://arenahub-web.vercel.app
* **Backend (Render):** https://arenahub-web.onrender.com ([`GET /health`](https://arenahub-web.onrender.com/health))

> **Nota sobre o plano gratuito do Render:** O backend hiberna após períodos sem acesso; a primeira requisição após hibernação pode levar cerca de 1 minuto (~30–60 s) para responder (com a instância já ativa, a resposta fica em torno de 300–500 ms).  
> **Nota para navegadores com bloqueadores (ex.: Brave Shields):** caso o navegador bloqueie requisições para `*.onrender.com` com `ERR_BLOCKED_BY_CLIENT`, desative o bloqueador para o domínio da aplicação.

### Documentação da API (OpenAPI)

A especificação completa dos 13 endpoints está em [`docs/openapi.yaml`](docs/openapi.yaml) (OpenAPI 3.0). Para navegar e testar as rotas, abra o arquivo no [Swagger Editor](https://editor.swagger.io/) (*File → Import file*). O servidor de produção já vem configurado; nas rotas protegidas, use o botão *Authorize* com o `token` retornado por `POST /auth/login`.

### Contas de Demonstração

O seed cria duas contas fictícias para testar o protótipo publicado:

| Usuário | E-mail | Senha |
| :--- | :--- | :--- |
| Lucas Ferreira | `usuario1@arenahub.com` | `arena2026` |
| Camila Rocha | `usuario2@arenahub.com` | `arena2026` |

As duas contas usam o Modo Atleta e o Modo Proprietário (conta única). A conta `usuario1` é dona das 6 quadras e das 2 reservas do seed. A conta `usuario2` começa sem quadras nem reservas; use-a para testar o `403` ao editar ou excluir uma quadra da `usuario1`.

## Banco de Dados (Migrations e Seeds)

Dentro de `backend/`, configure seu `.env` a partir de `.env.example` com a string de conexão do PostgreSQL (Neon) e execute:

```bash
npm install
npm run db:setup
```

Esse comando aplica as migrations versionadas (`prisma migrate deploy`) e popula o banco com dados fictícios de demonstração (2 contas de teste, 6 quadras e 2 reservas de exemplo).

### Créditos das Imagens dos Seeds

As imagens padrão das quadras de demonstração vêm do Wikimedia Commons sob licenças abertas:

| Quadra | Autoria | Licença | Arquivo |
| :--- | :--- | :--- | :--- |
| Arena Benedito Bentes | Velvet | CC BY-SA 4.0 | [Bondues beach volley aerodrome.jpg](https://commons.wikimedia.org/wiki/File:Bondues_beach_volley_aerodrome.jpg) |
| Arena Jatiúca | bakiraj | CC BY-SA 4.0 | [Football match at night from sideline.jpg](https://commons.wikimedia.org/wiki/File:Football_match_at_night_from_sideline.jpg) |
| Beach Club Ponta Verde | E. C. Kropp Co., Milwaukee | Domínio público | [Miami Beach - Tennis Courts 01.jpg](https://commons.wikimedia.org/wiki/File:Miami_Beach_-_Tennis_Courts_01.jpg) |
| Ginásio Farol | Orderinchaos | CC BY-SA 4.0 | [Hamersley indoor basketball court 1.jpg](https://commons.wikimedia.org/wiki/File:Hamersley_indoor_basketball_court_1.jpg) |
| Quadra Pajuçara | Globetrotter19 | CC BY-SA 4.0 | [Halle, Inneres, Sportstrasse, 2026 Rácalmás.jpg](https://commons.wikimedia.org/wiki/File:Halle,_Inneres,_Sportstrasse,_2026_R%C3%A1calm%C3%A1s.jpg) |
| Society Cruz das Almas | Martin Addison | CC BY-SA 2.0 | [Football Under Floodlights - geograph.org.uk - 619765.jpg](https://commons.wikimedia.org/wiki/File:Football_Under_Floodlights_-_geograph.org.uk_-_619765.jpg) |
