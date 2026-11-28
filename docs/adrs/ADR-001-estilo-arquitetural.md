# ADR-001: Estilo Arquitetural em Monolito em Camadas

* **Status:** Aceita
* **Data:** 2026-11-27
* **Contexto:** Projeto Arquitetural do ArenaHub Web (TSI 2026.2)

## Contexto
O sistema ArenaHub precisa atender requisitos críticos de integridade em reservas (evitar *double booking*), segurança em autenticação e clareza de manutenção para uma equipe pequena desenvolvendo um protótipo funcional em ciclos curtos com apoio de IA.

As duas alternativas avaliadas foram:
1. **Monolito em camadas** organizado por módulos de domínio (*bounded contexts*).
2. **Microsserviços orientados a eventos** (ex.: múltiplos serviços independentes com mensageria dedicada).

## Decisão
Adotar **Monolito em Camadas** implementado em **Node.js 20 + TypeScript + Express + Prisma ORM + PostgreSQL**, com Frontend desacoplado em **React + TypeScript + Vite**.

Cada módulo de negócio no backend (`auth`, `courts`, `bookings`) segue estritamente quatro camadas com dependência apontando para o domínio:

1. **Presentation (`presentation/`):** Controllers e rotas Express, validação de entrada (Zod) e serialização HTTP. Sem regra de negócio e sem acesso direto ao banco.
2. **Application (`application/`):** Casos de uso / Services e DTOs. Orquestra fluxos de negócio usando interfaces de repositório. Sem dependência de `req`/`res` do Express.
3. **Domain (`domain/`):** Entidades, invariantes de negócio, erros de domínio e interfaces (contratos) de repositório. Zero dependência de frameworks externos (Express ou Prisma).
4. **Infrastructure (`infrastructure/`):** Implementações concretas dos repositórios com Prisma ORM, geração/verificação de JWT e hash de senhas.

## Consequências
* **Positivas:**
  * Transações ACID nativas no PostgreSQL garantem unicidade de reservas (`UNIQUE(court_id, start)`) sem complexidade de consistência eventual.
  * Deploy único do backend e debug simplificado.
  * Fronteiras claras impedem que a IA misture SQL nas rotas ou regras de negócio no frontend.
* **Negativas / Trade-offs:**
  * Todos os módulos compartilham o mesmo processo e ciclo de deploy (aceitável e desejável para a escala do protótipo).
