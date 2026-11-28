# ADR-002: Adaptação de Infraestrutura para Planos Gratuitos (Free Tier)

* **Status:** Aceita
* **Data:** 2026-11-27
* **Contexto:** Publicação ponta a ponta do protótipo em Neon, Render e Vercel

## Contexto
A especificação inicial de arquitetura previa componentes adicionais de infraestrutura (cache em Redis, fila RabbitMQ, stack ELK para auditoria e storage dedicado de arquivos). Contudo, o protótipo da disciplina deve ser publicado integralmente em planos gratuitos usando **Neon** (PostgreSQL), **Render** (Backend) e **Vercel** (Frontend), mantendo simplicidade operacional e zero custo.

## Decisão
Simplificar a topologia de infraestrutura do protótipo sem comprometer a separação em camadas nem os requisitos de integridade:

1. **Banco de Dados único no Neon (PostgreSQL):**
   * Substitui a necessidade de Redis para verificação de disponibilidade: consultas indexadas em `bookings(court_id, start)` atendem o volume do protótipo abaixo de 200 ms.
   * A constraint `UNIQUE(court_id, start)` garante atomicidade contra reservas concorrentes.
2. **Sem broker de mensageria ou ELK no MVP:**
   * Logs estruturados padrão (`stdout`) capturados diretamente pelo painel do Render.
   * Notificações assíncronas e pagamentos ficam fora do escopo das histórias priorizadas.
3. **Imagens de quadras por URL (`imageUrl`) com fallback visual:**
   * Em vez de provisionar um bucket S3/Storage externo, a quadra aceita uma URL opcional (`imageUrl`). Caso vazia ou indisponível, o frontend renderiza um gradiente temático da modalidade.
4. **Tratamento de *Cold Start* do Render:**
   * Como o plano gratuito do Render hiberna após inatividade (levando até ~60s no primeiro acesso), o frontend exibirá feedback explícito de carregamento prolongado na inicialização.

## Consequências
* **Positivas:** Custo zero, configuração direta via variáveis de ambiente (`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `VITE_API_URL`) e menor superfície de falhas no deploy.
* **Negativas / Trade-offs:** Primeiro acesso após hibernação do Render possui latência elevada (documentada no `README.md` e tratada na UX).
