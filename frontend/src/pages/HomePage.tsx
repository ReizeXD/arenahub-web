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
          <Link to="/courts" className="primary-button">
            Explorar quadras
          </Link>
          <Link to="/login" className="secondary-button">
            Entrar
          </Link>
        </div>
      </section>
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

  return (
    <section aria-labelledby="welcome-heading">
      <div className="hub-hero">
        <span className="brand-badge">{modeLabel} ativo</span>
        <h1 id="welcome-heading" className="hub-title">
          Olá, {user?.fullName}
        </h1>
        <p className="hub-subtitle">
          Sessão autenticada ({user?.email}). Você pode alternar entre Modo Atleta e Modo
          Proprietário a qualquer momento sem trocar de conta.
        </p>
        <div className="hub-actions">
          <Link to="/courts" className="primary-button">
            Explorar catálogo de quadras
          </Link>
          <button type="button" className="secondary-button" onClick={toggleMode}>
            {nextActionLabel}
          </button>
        </div>
      </div>

      <EmptyState
        title="Área do Proprietário pronta para o Incremento 6.4"
        description="Em breve você visualizará suas quadras cadastradas e o formulário de cadastro diretamente aqui. Enquanto isso, você pode navegar pelo catálogo público."
        actionLabel={nextActionLabel}
        onAction={toggleMode}
      />
    </section>
  );
}
