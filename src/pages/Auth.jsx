import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  signInSchema,
  signUpSchema,
  formatZodErrors,
} from '../utils/validationSchemas';
import { apiRequest } from '../services/api';
import './Auth.css';

function Auth({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');

    const schema = mode === 'signup' ? signUpSchema : signInSchema;
    const payload =
      mode === 'signup' ? { fullName, email, password } : { email, password };

    const validation = schema.safeParse(payload);
    if (!validation.success) {
      setFieldErrors(formatZodErrors(validation.error));
      return;
    }

    const normalizedEmail = validation.data.email.toLowerCase();
    setIsSubmitting(true);

    try {
      const endpoint =
        mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const requestBody =
        mode === 'signup'
          ? {
              name: validation.data.fullName,
              email: normalizedEmail,
              password: validation.data.password,
            }
          : {
              email: normalizedEmail,
              password: validation.data.password,
            };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      });

      localStorage.setItem('cravely_token', data.token);
      localStorage.removeItem('cravely_registered_users');

      onLogin({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        joinedDate: new Date().toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
        }),
        isGuest: false,
      });
      navigate(redirectTo);
    } catch (err) {
      if (mode === 'signup' && err.message.toLowerCase().includes('already')) {
        setFieldErrors({
          email: 'An account with this email already exists. Try signing in.',
        });
      } else {
        setFormError(
          err.message ||
            'Invalid email or password. Create an account or use Guest Mode below.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestLogin = () => {
    localStorage.removeItem('cravely_token');
    onLogin({
      name: 'Guest Diner',
      email: 'guest@cravely.app',
      joinedDate: 'Dec 2026',
      isGuest: true,
    });
    navigate(redirectTo);
  };

  return (
    <section className="auth-page">
      <div className="auth-container">
        <div className="auth-card-grid">
          {/* Left Editorial Brand Column */}
          <div className="auth-brand-panel">
            <div>
              <p className="auth-kicker">Your Personal Table</p>
              <h1 className="auth-brand-title">
                Good food, saved in one place on <em>cravely.</em>
              </h1>
              <p className="auth-brand-copy">
                Sign in to save your favourite local kitchens, track your orders,
                and reorder past meals in one tap.
              </p>
            </div>

            <div className="auth-perks-list">
              <span>&bull; Save kitchens &amp; build your personal shortlist</span>
              <span>&bull; One-click reorder from past receipts</span>
              <span>&bull; Auto-fill delivery details at checkout</span>
            </div>
          </div>

          {/* Right Sign In / Register Column */}
          <div className="auth-form-panel">
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => switchMode('signup')}
              >
                Create Account
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {formError && <div className="auth-error">{formError}</div>}

              {mode === 'signup' && (
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor="auth-name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="field-input"
                    placeholder="e.g., Divya Bodke"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) {
                        setFieldErrors((prev) => ({ ...prev, fullName: '' }));
                      }
                    }}
                  />
                  {fieldErrors.fullName && (
                    <p
                      style={{
                        color: 'var(--text-accent)',
                        fontSize: '0.8rem',
                        marginTop: '0.35rem',
                      }}
                    >
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>
              )}

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="auth-email" className="field-label">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="field-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                />
                {fieldErrors.email && (
                  <p
                    style={{
                      color: 'var(--text-accent)',
                      fontSize: '0.8rem',
                      marginTop: '0.35rem',
                    }}
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="auth-password" className="field-label">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="field-input"
                  placeholder={
                    mode === 'signup'
                      ? 'Min 6 chars, with a letter & number'
                      : 'Enter your password'
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                />
                {fieldErrors.password && (
                  <p
                    style={{
                      color: 'var(--text-accent)',
                      fontSize: '0.8rem',
                      marginTop: '0.35rem',
                    }}
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? mode === 'login'
                    ? 'Signing In...'
                    : 'Creating Account...'
                  : mode === 'login'
                    ? 'Sign In to Cravely'
                    : 'Create Account'}
              </button>
            </form>

            <div className="auth-divider">or</div>

            <button
              type="button"
              className="auth-guest-btn"
              onClick={handleGuestLogin}
            >
              Continue as Guest (Instant Demo Access)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Auth;