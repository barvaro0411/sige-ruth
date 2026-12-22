import { useState } from 'react';
import { useAuth } from './AuthContext';
import { Lock, Mail, AlertCircle, Eye, EyeOff, GraduationCap } from 'lucide-react';

export default function LoginScreen() {
  const { login, error: contextError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || 'Credenciales no válidas o acceso denegado.');
      setLoading(false);
    }
  }

  return (
    <div className="login-screen ruth-access">
      <main className="access-frame">
        <section className="access-school">
          <div className="school-sign"><GraduationCap size={27} /> Gestión Ruth</div>
          <h1>Escuela de<br />Lenguaje Ruth</h1>
          <p>Gambino y Vascongados · Conchalí</p>
        </section>
        <div className="login-card">
          <header className="login-header">
            <h2 className="login-title">Iniciar sesión</h2>
            <p className="login-subtitle">Accede con tu cuenta institucional.</p>
          </header>

          {(error || contextError) && (
            <div className="login-error flex items-center gap-2" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error || contextError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="login-form" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Correo electrónico</label>
              <div className="input-with-icon">
                <Mail className="input-icon" size={18} aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="nombre@escuelaruth.cl"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Contraseña</label>
              <div className="input-with-icon">
                <Lock className="input-icon" size={18} aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={loading}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-gold login-submit"
              disabled={loading || !email || !password}
            >
              {loading ? 'Iniciando sesión...' : 'Ingresar'}
            </button>
          </form>

          <footer className="login-footer">¿Problemas para ingresar? Contacta a dirección.</footer>
        </div>
      </main>
    </div>
  );
}
