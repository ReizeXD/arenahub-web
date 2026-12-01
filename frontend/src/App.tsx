import { useEffect } from 'react';
import { ErrorBanner } from './components/ErrorBanner';
import { LoadingState } from './components/LoadingState';
import { Navbar } from './components/Navbar';
import { useAppMode } from './context/appModeContext';
import { AppModeProvider } from './context/AppModeProvider';
import { useAuth } from './context/authContext';
import { AuthProvider } from './context/AuthProvider';
import { useRouter } from './context/routerContext';
import { RouterProvider } from './context/RouterProvider';
import { CourtDetailPage } from './pages/CourtDetailPage';
import { CourtFormPage } from './pages/CourtFormPage';
import { CourtsListPage } from './pages/CourtsListPage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { MyCourtsPage } from './pages/MyCourtsPage';
import { RegisterPage } from './pages/RegisterPage';
import { StatusPage } from './pages/StatusPage';
import { AppMode } from './types/api';

function RedirectEffect({ to }: { to: string }) {
  const { navigate } = useRouter();

  useEffect(() => {
    navigate(to, { replace: true });
  }, [navigate, to]);

  return null;
}

function extractCourtIdFromPath(pathname: string): string | null {
  const match = /^\/courts\/([^/]+)$/.exec(pathname);
  if (!match) {
    return null;
  }

  const segment = decodeURIComponent(match[1]);
  if (segment === 'mine' || segment === 'new') {
    return null;
  }

  return segment;
}

function extractEditCourtIdFromPath(pathname: string): string | null {
  const match = /^\/courts\/([^/]+)\/edit$/.exec(pathname);
  return match ? decodeURIComponent(match[1]) : null;
}

function renderProtectedRoute(pathname: string, isAuthenticated: boolean) {
  if (pathname === '/bookings') {
    return isAuthenticated ? <MyBookingsPage /> : <RedirectEffect to="/login" />;
  }

  if (pathname === '/courts/mine') {
    return isAuthenticated ? <MyCourtsPage /> : <RedirectEffect to="/login" />;
  }

  if (pathname === '/courts/new') {
    return isAuthenticated ? <CourtFormPage /> : <RedirectEffect to="/login" />;
  }

  const editCourtId = extractEditCourtIdFromPath(pathname);
  if (editCourtId) {
    return isAuthenticated ? (
      <CourtFormPage courtId={editCourtId} />
    ) : (
      <RedirectEffect to="/login" />
    );
  }

  return null;
}

function renderRoute(pathname: string, isAuthenticated: boolean, mode: AppMode) {
  if (pathname === '/login') {
    return isAuthenticated ? <RedirectEffect to="/" /> : <LoginPage />;
  }

  if (pathname === '/register') {
    return isAuthenticated ? <RedirectEffect to="/" /> : <RegisterPage />;
  }

  if (pathname === '/status') {
    return <StatusPage />;
  }

  const protectedView = renderProtectedRoute(pathname, isAuthenticated);
  if (protectedView) {
    return protectedView;
  }

  if (pathname === '/courts') {
    return <CourtsListPage />;
  }

  const courtId = extractCourtIdFromPath(pathname);
  if (courtId) {
    return <CourtDetailPage courtId={courtId} />;
  }

  if (isAuthenticated && mode === 'owner') {
    return <MyCourtsPage />;
  }

  return <CourtsListPage />;
}

function AppContent() {
  const { pathname } = useRouter();
  const { isAuthenticated, isInitializing, sessionError, retrySession } = useAuth();
  const { mode } = useAppMode();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        {isInitializing && <LoadingState message="Restaurando sua sessão..." />}
        {!isInitializing && sessionError && (
          <ErrorBanner message={sessionError} onRetry={() => void retrySession()} />
        )}
        {!isInitializing && renderRoute(pathname, isAuthenticated, mode)}
      </main>
    </div>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <AppModeProvider>
          <AppContent />
        </AppModeProvider>
      </AuthProvider>
    </RouterProvider>
  );
}

export default App;
