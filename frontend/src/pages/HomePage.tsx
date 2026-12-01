import { EmptyState } from '../components/EmptyState';
import { Link } from '../components/Link';
import { useAppMode } from '../context/appModeContext';
import { useAuth } from '../context/authContext';

function VisitorHero() {
  return (
    <>
      <section className="hub-hero" aria-labelledby="hero-heading">
        <span className="brand-badge">Athletic Modernist · Maceió</span>
        <h1 id="hero-heading" className="hub-title">
          Encontre quadras disponíveis e reserve seu próximo jogo em segundos.
        </h1>
        <p className="hub-subtitle">
          No ArenaHub, uma única conta permite explorar horários disponíveis como atleta ou
          cadastrar e gerenciar suas próprias quadras como proprietário.
        </p>
        <div className="hub-actions">
          <Link to="/register" className="primary-button">
            Criar conta gratuita
          </Link>
          <Link to="/login" className="secondary-button">
            Já tenho conta · Entrar
          </Link>
        </div>
      </section>

      <div className="hub-grid">
        <article className="hub-card">
          <h2 className="hub-card-title">Modo Atleta</h2>
          <p className="hub-card-text">
            Filtre por modalidade, consulte horários livres de 1h e acompanhe seus próximos jogos.
          </p>
        </article>
        <article className="hub-card">
          <h2 className="hub-card-title">Modo Proprietário</h2>
          <p className="hub-card-text">
            Alterne na barra superior sem novo login para cadastrar e gerenciar suas quadras.
          </p>
        </article>
      </div>
    </>
  );
}

export function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { mode, toggleMode } = useAppMode();

  if (!isAuthenticated) {
    return <VisitorHero />;
  }

  const isOwner = mode === 'owner';
  const modeLabel = isOwner ? 'Modo Proprietário' : 'Modo Atleta';
  const nextActionLabel = isOwner ? 'Alternar para Modo Atleta' : 'Alternar para Modo Proprietário';
  const emptyTitle = isOwner
    ? 'Área do Proprietário pronta para o próximo incremento'
    : 'Área do Atleta pronta para o próximo incremento';
  const emptyDescription = isOwner
    ? 'No Incremento 6.4 você visualizará suas quadras cadastradas e o formulário para publicar novas quadras aqui.'
    : 'No Incremento 6.2 você poderá explorar o catálogo de quadras, filtrar por modalidade e agendar horários aqui.';

  return (
    <section aria-labelledby="welcome-heading">
      <div className="hub-hero">
        <span className="brand-badge">{modeLabel} ativo</span>
        <h1 id="welcome-heading" className="hub-title">
          Olá, {user?.fullName}
        </h1>
        <p className="hub-subtitle">
          Sessão autenticada com sucesso ({user?.email}). Use o alternador no topo ou o botão abaixo
          para trocar entre a visão de Atleta e Proprietário.
        </p>
        <div className="hub-actions">
          <button type="button" className="secondary-button" onClick={toggleMode}>
            {nextActionLabel}
          </button>
        </div>
      </div>

      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={nextActionLabel}
        onAction={toggleMode}
      />
    </section>
  );
}
