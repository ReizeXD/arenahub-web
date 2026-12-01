import { useAppMode } from '../context/appModeContext';
import { useAuth } from '../context/authContext';
import { useRouter } from '../context/routerContext';
import { AppMode } from '../types/api';
import { Link } from './Link';

function navLinkClass(isActive: boolean): string {
  return isActive ? 'nav-link nav-link--active' : 'nav-link';
}

function isCatalogActive(pathname: string, isAuthenticated: boolean, mode: AppMode): boolean {
  if (pathname === '/courts/mine' || pathname === '/courts/new') {
    return false;
  }
  if (pathname === '/courts' || pathname.startsWith('/courts/')) {
    return true;
  }
  return pathname === '/' && (!isAuthenticated || mode === 'athlete');
}

interface NavLinksProps {
  pathname: string;
  isAuthenticated: boolean;
  mode: AppMode;
}

function NavLinks({ pathname, isAuthenticated, mode }: NavLinksProps) {
  if (!isAuthenticated) {
    return (
      <>
        <Link to="/courts" className={navLinkClass(isCatalogActive(pathname, false, mode))}>
          Quadras
        </Link>
        <Link to="/status" className={navLinkClass(pathname === '/status')}>
          Status
        </Link>
      </>
    );
  }

  if (mode === 'owner') {
    const isMineActive = pathname === '/courts/mine' || pathname === '/';
    return (
      <>
        <Link to="/courts/mine" className={navLinkClass(isMineActive)}>
          Minhas Quadras
        </Link>
        <Link to="/courts/new" className={navLinkClass(pathname === '/courts/new')}>
          Nova Quadra
        </Link>
        <Link to="/courts" className={navLinkClass(isCatalogActive(pathname, true, mode))}>
          Catálogo
        </Link>
        <Link to="/status" className={navLinkClass(pathname === '/status')}>
          Status
        </Link>
      </>
    );
  }

  return (
    <>
      <Link to="/courts" className={navLinkClass(isCatalogActive(pathname, true, mode))}>
        Quadras
      </Link>
      <Link to="/bookings" className={navLinkClass(pathname === '/bookings')}>
        Meus Agendamentos
      </Link>
      <Link to="/status" className={navLinkClass(pathname === '/status')}>
        Status
      </Link>
    </>
  );
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { mode, setMode } = useAppMode();
  const { pathname, navigate } = useRouter();

  const handleSelectMode = (nextMode: AppMode) => {
    setMode(nextMode);
    navigate(nextMode === 'owner' ? '/courts/mine' : '/courts');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Navegação principal">
        <Link to="/" className="brand-link">
          <span className="brand-mark" aria-hidden="true">
            AH
          </span>
          <span>ArenaHub</span>
        </Link>

        {isAuthenticated && (
          <div className="mode-switcher" role="group" aria-label="Modo de uso">
            <button
              type="button"
              className={mode === 'athlete' ? 'mode-pill mode-pill--active' : 'mode-pill'}
              aria-pressed={mode === 'athlete'}
              onClick={() => handleSelectMode('athlete')}
            >
              Modo Atleta
            </button>
            <button
              type="button"
              className={mode === 'owner' ? 'mode-pill mode-pill--active' : 'mode-pill'}
              aria-pressed={mode === 'owner'}
              onClick={() => handleSelectMode('owner')}
            >
              Modo Proprietário
            </button>
          </div>
        )}

        <div className="nav-actions">
          <NavLinks pathname={pathname} isAuthenticated={isAuthenticated} mode={mode} />

          {isAuthenticated ? (
            <>
              <span className="nav-user">{user?.fullName}</span>
              <button type="button" className="ghost-button" onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={navLinkClass(pathname === '/login')}>
                Entrar
              </Link>
              <Link to="/register" className="primary-button">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
