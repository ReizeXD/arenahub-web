import { FormEvent, useState } from 'react';
import { ErrorBanner } from '../components/ErrorBanner';
import { Link } from '../components/Link';
import { LoadingState } from '../components/LoadingState';
import { useAuth } from '../context/authContext';
import { useRouter } from '../context/routerContext';
import { extractErrorMessage, validateLoginFields } from '../utils/authValidation';

export function LoginPage() {
  const { login } = useAuth();
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateLoginFields({ email, password });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await login({ email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (error: unknown) {
      setErrorMessage(extractErrorMessage(error, 'Não foi possível entrar. Tente novamente.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page" aria-labelledby="login-heading">
      <div className="auth-card">
        <span className="brand-badge">Conta Única · ArenaHub</span>
        <h1 id="login-heading" className="auth-title">
          Entrar na sua conta
        </h1>
        <p className="auth-subtitle">
          Acesse para reservar horários em quadras ou gerenciar seus espaços esportivos.
        </p>

        {errorMessage && <ErrorBanner message={errorMessage} />}
        {submitting && <LoadingState message="Autenticando..." compact />}

        <form className="auth-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              E-mail
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="nome@exemplo.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Senha
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="Sua senha"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="auth-footer">
          Ainda não tem conta?{' '}
          <Link to="/register" className="text-link">
            Criar conta
          </Link>
        </p>
      </div>
    </section>
  );
}
