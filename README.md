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
* [Diagramas C4](docs/c4/diagramas-c4.md)
* [ADR-001: Estilo Arquitetural em Monolito em Camadas](docs/adrs/ADR-001-estilo-arquitetural.md)
* [ADR-002: Adaptação de Infraestrutura para Planos Gratuitos](docs/adrs/ADR-002-adaptacao-prototipo-free-tier.md)
* [Registro de Uso de IA](docs/registro-ia.md)

## URLs Publicadas

* **Frontend (Vercel):** *A definir na Etapa 2*
* **Backend (Render):** *A definir na Etapa 2* (`GET /health`)

> **Nota sobre o plano gratuito do Render:** O backend hiberna após períodos sem acesso; a primeira requisição após hibernação pode levar cerca de 1 minuto.
