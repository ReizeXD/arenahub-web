import { useEffect } from 'react';
import { ErrorBanner } from './components/ErrorBanner';
import { LoadingState } from './components/LoadingState';
import { Navbar } from './components/Navbar';
import { AppModeProvider } from './context/AppModeProvider';
import { AuthProvider } from './context/AuthProvider';
import { useAuth } from './context/authContext';
import { RouterProvider } from './context/RouterProvider';
import { useRouter } from './context/routerContext';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StatusPage } from './pages/StatusPage';

function RedirectEffect({ to }: { to: string }) {
  const { navigate } = useRouter();

  useEffect(() => {
    navigate(to, { replace: true });
  }, [navigate, to]);

  return null;
}

function renderRoute(pathname: string, isAuthenticated: boolean) {
  if (pathname === '/login') {
    return isAuthenticated ? <RedirectEffect to="/" /> : <LoginPage />;
  }

  if (pathname === '/register') {
    return isAuthenticated ? <RedirectEffect to="/" /> : <RegisterPage />;
  }

  if (pathname === '/status') {
    return <StatusPage />;
  }

  return <HomePage />;
}

function AppContent() {
  const { pathname } = useRouter();
  const { isAuthenticated, isInitializing, sessionError, retrySession } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        {isInitializing && <LoadingState message="Restaurando sua sessão..." />}
        {!isInitializing && sessionError && (
          <ErrorBanner message={sessionError} onRetry={() => void retrySession()} />
        )}
        {!isInitializing && renderRoute(pathname, isAuthenticated)}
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
