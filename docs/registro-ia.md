# Registro de Uso de IA — ArenaHub Web

Conforme exigido nas diretrizes da atividade prática, este documento registra a transparência no uso de ferramentas de IA ao longo do ciclo de vida do desenvolvimento do protótipo.

| Data | Ferramenta (plano) | Etapa | Prompt (resumo) | Resultado e verificação | Ajustes manuais |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 27/11/2026 | Antigravity (Gemini 3.8 Flash) | 1. Pacote de Contexto | Analisar requisitos e arquitetura para estruturar o plano de implementação e escopo do protótipo | Plano detalhado inicial gerado em `docs/plano-de-implementacao.md` | Revisão dos critérios de aceite e adequação à infraestrutura gratuita (Neon/Render/Vercel) |
| 27/11/2026 | Antigravity (Gemini 4 Neon) | 1. Pacote de Contexto | Refinar o escopo do protótipo para contemplar autenticação (login/cadastro), Modo Proprietário (cadastro de quadras) e histórico de agendamentos (próximos e passados) | Plano atualizado para 5 HUs Must Have + 1 Should Have (edição de quadra) mantendo total aderência ao ADR-001/PostgreSQL | Definição das invariantes de domínio, modelo relacional com constraints ACID `UNIQUE(court_id, start)` e catálogo inicial de seeds |
| 27/11/2026 | Antigravity (Gemini 4 Hydrogen) | 1. Pacote de Contexto | Gerar os artefatos completos da Etapa 1 (`historias-escopo.md`, `ADR-001`, `ADR-002`, `diagramas-c4.md`, `api-contract.md`), inicializar pastas `/backend` e `/frontend` e revisar inconsistências entre contrato e histórias | Pacote de contexto completo criado; apontada a necessidade de registrar `GET /courts/mine` antes de `GET /courts/:id` no Express | Remoção dos PDFs antigos desatualizados para padronizar `/docs` e atualização do `README.md` |
