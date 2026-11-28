# Diagramas C4 — ArenaHub Web

Os diagramas abaixo descrevem a arquitetura do protótipo alinhada ao **ADR-001** e ao **ADR-002**.

---

## Nível 1: Contexto do Sistema

```mermaid
flowchart LR
    Usuario["Usuário (Atleta e Proprietário)"]
    ArenaHub["ArenaHub Web (Sistema de Quadras e Agendamentos)"]

    Usuario -->|"Busca quadras, agenda horários e gerencia suas quadras (HTTPS)"| ArenaHub
```

---

## Nível 2: Contêineres

```mermaid
flowchart TB
    Usuario["Usuário (Navegador Web)"]

    subgraph Vercel["Vercel (Hospedagem Frontend)"]
        WebApp["Web App (React + TypeScript + Vite)"]
    end

    subgraph Render["Render (Hospedagem Backend)"]
        API["API REST Monolito em Camadas (Node.js + Express + Prisma)"]
    end

    subgraph Neon["Neon (Banco Gerenciado)"]
        DB[("PostgreSQL (users, courts, bookings)")]
    end

    Usuario -->|"Interage via UI"| WebApp
    WebApp -->|"Requisições JSON + JWT via HTTPS"| API
    API -->|"Consultas SQL e Transações ACID"| DB
```

---

## Nível 3: Componentes do Backend

Cada módulo (`auth`, `courts`, `bookings`) segue a mesma estrutura interna em 4 camadas:

```mermaid
flowchart TB
    Client["Web App (React)"] -->|"HTTP/JSON"| Presentation

    subgraph Backend["Módulos Backend (auth, courts, bookings)"]
        Presentation["Presentation (Controllers, Routes, Zod Validation)"]
        Application["Application (Services / Casos de Uso, DTOs)"]
        Domain["Domain (Entidades, Invariantes, Interfaces de Repositório)"]
        Infrastructure["Infrastructure (Prisma Repositories, Bcrypt, JWT)"]

        Presentation -->|"Chama"| Application
        Application -->|"Usa entidades e portas"| Domain
        Infrastructure -.->|"Implementa interfaces"| Domain
        Application -->|"Injeção de dependência"| Infrastructure
    end

    Infrastructure -->|"Prisma Client"| NeonDB[("PostgreSQL (Neon)")]
```

---

## Nível 4: Diagrama de Classes (Domínio Principal)

```mermaid
classDiagram
    class User {
        +UUID id
        +String fullName
        +String email
        +String passwordHash
        +DateTime createdAt
    }

    class Court {
        +String id
        +UUID ownerId
        +String name
        +Sport sport
        +String address
        +Int pricePerHourInCents
        +String imageUrl
        +Int openingHour
        +Int closingHour
        +isOwnedBy(userId) bool
        +validate() void
    }

    class Booking {
        +UUID id
        +String courtId
        +UUID userId
        +DateTime start
        +Int durationMinutes
        +DateTime createdAt
        +end() DateTime
        +isPast(now) bool
    }

    class Sport {
        <<enumeration>>
        FUTSAL
        SOCIETY
        VOLLEYBALL
        BEACH_TENNIS
        BASKETBALL
    }

    User "1" --> "0..*" Court : possui (ownerId)
    User "1" --> "0..*" Booking : realiza (userId)
    Court "1" --> "0..*" Booking : recebe (courtId)
    Court --> Sport : modalidade
```
