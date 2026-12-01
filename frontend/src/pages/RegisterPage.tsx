import { FormEvent, useState } from 'react';
import { ErrorBanner } from '../components/ErrorBanner';
import { Link } from '../components/Link';
import { LoadingState } from '../components/LoadingState';
import { useAuth } from '../context/authContext';
import { useRouter } from '../context/routerContext';
import { extractErrorMessage, validateRegisterFields } from '../utils/authValidation';

export function RegisterPage() {
  const { register } = useAuth();
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateRegisterFields({ fullName, email, password });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (error: unknown) {
      setErrorMessage(
        extractErrorMessage(error, 'Não foi possível criar sua conta. Tente novamente.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page" aria-labelledby="register-heading">
      <div className="auth-card">
        <span className="brand-badge">Conta Única · ArenaHub</span>
        <h1 id="register-heading" className="auth-title">
          Criar conta gratuita
        </h1>
        <p className="auth-subtitle">
          Com uma única conta você joga como atleta e também pode cadastrar suas quadras.
        </p>

        {errorMessage && <ErrorBanner message={errorMessage} />}
        {submitting && <LoadingState message="Criando sua conta..." compact />}

        <form className="auth-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="form-group">
            <label htmlFor="register-full-name" className="form-label">
              Nome completo
            </label>
            <input
              id="register-full-name"
              type="text"
              className="form-input"
              placeholder="Maria Silva"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email" className="form-label">
              E-mail
            </label>
            <input
              id="register-email"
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
            <label htmlFor="register-password" className="form-label">
              Senha
            </label>
            <input
              id="register-password"
              type="password"
              className="form-input"
              placeholder="Crie uma senha forte"
              autoComplete="new-password"
              aria-describedby="register-password-hint"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
            <p id="register-password-hint" className="form-hint">
              Mínimo de 8 caracteres, contendo pelo menos 1 letra e 1 número.
            </p>
          </div>

          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="auth-footer">
          Já possui conta?{' '}
          <Link to="/login" className="text-link">
            Entrar
          </Link>
        </p>
      </div>
    </section>
  );
}
