import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  X,
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
  AlertCircle,
  Loader,
  Eye,
  EyeOff,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  quickLogin,
} from '../services/authService';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const { t } = useStore();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetAndSwitch = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError(t('សូមបញ្ចូលអ៊ីមែលរបស់អ្នក', 'Please enter your email address'));
      return;
    }

    if (password.length < 6) {
      setError(t('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ', 'Password must be at least 6 characters'));
      return;
    }

    if (isRegister) {
      if (!name.trim()) {
        setError(t('សូមបញ្ចូលឈ្មោះពេញរបស់អ្នក', 'Please enter your full name'));
        return;
      }
      if (password !== confirmPassword) {
        setError(t('ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ', 'Passwords do not match'));
        return;
      }
    }

    setLoading(true);
    try {
      const res = isRegister
        ? await registerWithEmail(cleanEmail, password, name.trim())
        : await loginWithEmail(cleanEmail, password);

      if (res.success && res.user) {
        setPassword('');
        setConfirmPassword('');
        onAuthSuccess(res.user, isRegister ? 'registered' : 'logged_in');
        onClose();
      } else {
        setError(
          res.message ||
            t(
              'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ',
              'Invalid email or password'
            )
        );
      }
    } catch (err) {
      setError(err?.message || t('មានបញ្ហាក្នុងការដំណើរការ', 'Authentication failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await loginWithGoogle();
      if (res.success && res.user) {
        onAuthSuccess(res.user, 'google_logged_in');
        onClose();
      } else {
        setError(res.message || t('មិនអាចភ្ជាប់ Google Sign-In បានទេ', 'Google sign-in failed'));
      }
    } catch (err) {
      setError(err?.message || t('មិនអាចភ្ជាប់ Google Sign-In បានទេ', 'Google sign-in failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    setLoading(true);
    try {
      const res = await quickLogin(role);
      if (res.success && res.user) {
        onAuthSuccess(res.user, 'logged_in');
        onClose();
      } else {
        setError(res.message || t('មិនអាចចូលគណនីគំរូបានទេ', 'Quick login failed'));
      }
    } catch (err) {
      setError(err?.message || t('មិនអាចចូលគណនីគំរូបានទេ', 'Quick login failed'));
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px 10px 36px',
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid var(--border-light, rgba(255,255,255,0.15))',
    color: 'inherit',
    fontSize: '0.9rem',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--card-bg, #1a1a24)',
          border: '1px solid var(--border-light, rgba(255, 255, 255, 0.14))',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '440px',
          padding: '28px',
          boxShadow: '0 24px 50px rgba(0,0,0,0.6)',
          position: 'relative',
          color: 'var(--text-primary, #fff)',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'rgba(255,255,255,0.08)',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'inherit',
          }}
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #ff5e36, #ff9900)',
              marginBottom: '10px',
              boxShadow: '0 6px 18px rgba(255, 94, 54, 0.4)',
              color: '#ffffff',
            }}
          >
            <ShoppingBag size={26} />
          </div>
          <h2 style={{ fontSize: '1.42rem', fontWeight: 800, margin: '0 0 6px 0' }}>
            {isRegister
              ? t('បង្កើតគណនីថ្មី', 'Create Account')
              : t('ចូលគណនី StepUp', 'Sign In to StepUp')}
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary, #9ca3af)', margin: 0 }}>
            {isRegister
              ? t('ចុះឈ្មោះគណនីផ្ទាល់ខ្លួន ឬប្រើ Google (Gmail)', 'Create your account or continue with Google')
              : t('ចូលគណនី StepUp ដើម្បីទិញទំនិញ និងតាមដានការកុម្ម៉ង់', 'Sign in to shop and track your orders')}
          </p>
        </div>

        {/* Quick Setup / Test Accounts Box (matches user design) */}
        <div
          style={{
            border: '1px solid rgba(255, 138, 61, 0.45)',
            background: 'rgba(255, 110, 48, 0.06)',
            borderRadius: '14px',
            padding: '12px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
              fontSize: '0.78rem',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                color: '#ff944d',
                fontWeight: 700,
              }}
            >
              <Sparkles size={14} />
              {t('ចូលគណនីគំរូភ្លាមៗ', 'Quick Demo Sign In')}
            </span>
            <span style={{ color: 'var(--text-muted, #9ca3af)', fontSize: '0.74rem' }}>
              {t('សម្រាប់តេស្ត', 'For Testing')}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
            }}
          >
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('customer')}
              style={{
                textAlign: 'left',
                padding: '10px 11px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.04)',
                color: 'inherit',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: '2px',
                }}
              >
                <User size={14} style={{ color: '#ff944d', flexShrink: 0 }} />
                <span>Demo Customer</span>
              </div>
              <div
                style={{
                  fontSize: '0.71rem',
                  color: 'var(--text-secondary, #9ca3af)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                customer@stepupshoes.com
              </div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('admin')}
              style={{
                textAlign: 'left',
                padding: '10px 11px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.04)',
                color: 'inherit',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: '2px',
                }}
              >
                <ShieldCheck size={14} style={{ color: '#fbbf24', flexShrink: 0 }} />
                <span>Admin StepUp</span>
              </div>
              <div
                style={{
                  fontSize: '0.71rem',
                  color: 'var(--text-secondary, #9ca3af)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                admin@stepupshoes.com
              </div>
            </button>
          </div>
        </div>

        {/* Mode Switch Tabs */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '14px',
          }}
        >
          <button
            type="button"
            onClick={() => resetAndSwitch(false)}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '9px',
              border: 'none',
              background: !isRegister ? 'var(--accent-primary, #ff5e36)' : 'transparent',
              color: !isRegister ? '#fff' : 'var(--text-secondary, #9ca3af)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {t('ចូលគណនី', 'Sign In')}
          </button>
          <button
            type="button"
            onClick={() => resetAndSwitch(true)}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '9px',
              border: 'none',
              background: isRegister ? 'var(--accent-primary, #ff5e36)' : 'transparent',
              color: isRegister ? '#fff' : 'var(--text-secondary, #9ca3af)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {t('ចុះឈ្មោះ', 'Create Account')}
          </button>
        </div>

        {/* Real Google / Gmail Sign-In Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            padding: '11px 14px',
            borderRadius: '12px',
            border: '1px solid var(--border-light, rgba(255,255,255,0.18))',
            background: 'rgba(255,255,255,0.08)',
            color: 'inherit',
            fontSize: '0.92rem',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: '14px',
            transition: 'background 0.2s',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.55 10.79l7.98-6.2z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          <span>{t('ចូលជាមួយ Google', 'Continue with Google')}</span>
        </button>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            margin: '0 0 14px',
            color: 'var(--text-muted, #9ca3af)',
            fontSize: '0.78rem',
          }}
        >
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.12)' }} />
          <span>{t('ឬប្រើអ៊ីមែល', 'Or use email')}</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.12)' }} />
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#f87171',
              borderRadius: '10px',
              padding: '10px 12px',
              fontSize: '0.83rem',
              marginBottom: '14px',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', fontWeight: 600 }}>
                {t('ឈ្មោះពេញ (Full Name)', 'Full Name')}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder={t('បញ្ចូលឈ្មោះរបស់អ្នក', 'Enter your full name')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                  autoComplete="name"
                  required={isRegister}
                />
                <User
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: 0.55,
                  }}
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', fontWeight: 600 }}>
              {t('អ៊ីមែល (Email)', 'Email Address')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                placeholder="name@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                autoComplete="email"
                required
              />
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  opacity: 0.55,
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: isRegister ? '12px' : '18px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', fontWeight: 600 }}>
              {t('ពាក្យសម្ងាត់ (Password)', 'Password')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t('យ៉ាងតិច ៦ តួអក្សរ', 'At least 6 characters')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ ...inputStyle, paddingRight: '40px' }}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                minLength={6}
              />
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  opacity: 0.55,
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  opacity: 0.65,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0,
                }}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', fontWeight: 600 }}>
                {t('បញ្ជាក់ពាក្យសម្ងាត់ (Confirm Password)', 'Confirm Password')}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('បញ្ចូលពាក្យសម្ងាត់ម្តងទៀត', 'Re-enter your password')}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={inputStyle}
                  autoComplete="new-password"
                  required={isRegister}
                  minLength={6}
                />
                <ShieldCheck
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: 0.55,
                  }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #ff5e36, #ff9900)',
              color: '#fff',
              fontSize: '0.94rem',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(255, 94, 54, 0.4)',
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? (
              <Loader size={18} className="spin" />
            ) : isRegister ? (
              <UserPlus size={18} />
            ) : (
              <LogIn size={18} />
            )}
            <span>
              {isRegister
                ? t('ចុះឈ្មោះឥឡូវនេះ', 'Create Account')
                : t('ចូលគណនី', 'Sign In')}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
