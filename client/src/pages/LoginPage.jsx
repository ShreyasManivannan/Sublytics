import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Wallet, Mail, Lock, Eye, EyeOff, User, ArrowRight,
  Sparkles, TrendingUp, BellRing, ShieldCheck, Zap,
  BarChart3, CreditCard, Bell,
} from 'lucide-react'
import useAuthStore from '../store/authStore'

const FEATURES = [
  { icon: BarChart3, label: 'Dynamic Analytics',  desc: 'Live charts from real MySQL data'    },
  { icon: Bell,      label: 'Smart Alerts',        desc: 'Renewal reminders before billing'    },
  { icon: ShieldCheck,label: 'Secure JWT Auth',   desc: 'bcrypt + token-based sessions'       },
  { icon: TrendingUp, label: 'Budget Tracker',    desc: 'Set limits, track spending trends'   },
]

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [error, setError]       = useState('')

  const login       = useAuthStore((s) => s.login)
  const register    = useAuthStore((s) => s.register)
  const googleLogin = useAuthStore((s) => s.googleLogin)
  const isLoading   = useAuthStore((s) => s.isLoading)
  const navigate    = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password || (isRegister && !name)) {
      setError('Please fill in all required fields')
      return
    }
    const res = isRegister
      ? await register(name, email, password)
      : await login(email, password)
    if (res.success) navigate('/dashboard')
    else setError(res.message || 'Authentication failed')
  }

  const handleGoogle = async () => {
    setError('')
    const res = await googleLogin()
    if (res.success) navigate('/dashboard')
    else setError('Google sign-in failed')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-page)', position: 'relative', overflow: 'hidden' }}>

      {/* Decorative shapes */}
      <div className="hero-shape-1" />
      <div className="hero-shape-2" />
      <div className="hero-shape-3" />

      {/* LEFT — Brand showcase (desktop only) */}
      <div style={{
        display: 'none',
        flex: '1',
        padding: '3rem',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        zIndex: 1,
        borderRight: '1px solid var(--border)',
      }} className="login-left">

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 44, height: 44,
            borderRadius: 'var(--r-lg)',
            background: 'linear-gradient(135deg, var(--accent), var(--purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-accent)',
          }}>
            <Wallet size={22} color="#fff" />
          </div>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-1)', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em' }}>Sublytics</span>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: -2 }}>Subscription Intelligence</div>
          </div>
        </div>

        {/* Hero */}
        <div style={{ maxWidth: 480 }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.35rem 0.85rem',
              background: 'var(--accent-bg)',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 'var(--r-full)',
              fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)',
              marginBottom: '1.25rem',
            }}>
              <Sparkles size={12} /> Full-Stack React + Node.js + MySQL
            </span>
            <h1 style={{
              fontSize: '2.75rem', fontWeight: 900,
              lineHeight: 1.15, letterSpacing: '-0.04em',
              color: 'var(--text-1)',
              fontFamily: 'var(--font-display)',
              marginBottom: '1rem',
            }}>
              Manage every{' '}
              <span style={{
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--purple) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>subscription</span>{' '}
              in one place
            </h1>
            <p style={{ fontSize: '1rem', color: 'var(--text-2)', lineHeight: 1.7 }}>
              Track recurring bills, get renewal alerts, analyze spending patterns — all powered by real-time MySQL analytics.
            </p>
          </div>

          {/* Feature list */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-lg)',
                padding: '1rem',
                boxShadow: 'var(--shadow-xs)',
              }}>
                <div style={{
                  width: 36, height: 36,
                  borderRadius: 'var(--r-md)',
                  background: 'var(--accent-bg)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '0.65rem',
                }}>
                  <Icon size={17} color="var(--accent)" />
                </div>
                <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: '0.2rem' }}>{label}</p>
                <p style={{ fontSize: '0.7375rem', color: 'var(--text-3)', lineHeight: 1.5 }}>{desc}</p>
              </div>
            ))}
          </div>

          {/* Live dashboard preview mini card */}
          <div style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-xl)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-md)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', marginBottom: 2 }}>Monthly Spend</p>
                <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.03em' }}>₹4,240<span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-3)' }}>/mo</span></p>
              </div>
              <span style={{ background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--r-full)', padding: '0.25rem 0.75rem', fontSize: '0.75rem', fontWeight: 700 }}>Under budget ✓</span>
            </div>
            {[{ name: 'Netflix', amt: '₹649', days: '5d', color: '#ef4444' }, { name: 'Spotify', amt: '₹119', days: '2d', color: '#1db954' }, { name: 'iCloud', amt: '₹75', days: '1d', color: '#0071e3' }].map((item) => (
              <div key={item.name} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.6rem 0.75rem',
                background: 'var(--bg-muted)',
                borderRadius: 'var(--r-md)',
                marginBottom: '0.5rem',
                border: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 'var(--r-md)', background: item.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8125rem', fontWeight: 800, color: item.color }}>{item.name[0]}</div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{item.name}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)' }}>{item.amt}</p>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--warning)', fontWeight: 600 }}>in {item.days}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-3)', fontSize: '0.8125rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><ShieldCheck size={14} color="var(--success)" /><span>JWT secured</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><BellRing size={14} color="var(--accent)" /><span>Smart alerts</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Zap size={14} color="var(--warning)" /><span>Real-time data</span></div>
        </div>
      </div>

      {/* RIGHT — Auth form */}
      <div style={{
        width: '100%',
        maxWidth: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        position: 'relative',
        zIndex: 1,
      }} className="login-right">
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Mobile logo */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }} className="mobile-logo">
            <div style={{
              width: 56, height: 56,
              borderRadius: 'var(--r-xl)',
              background: 'linear-gradient(135deg, var(--accent), var(--purple))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 0.875rem',
              boxShadow: 'var(--shadow-accent)',
            }}>
              <Wallet size={26} color="#fff" />
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-1)', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em' }}>Sublytics</h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Subscription intelligence platform</p>
          </div>

          {/* Card */}
          <div style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-2xl)',
            padding: '2rem',
            boxShadow: 'var(--shadow-lg)',
          }}>
            {/* Tabs */}
            <div style={{
              display: 'flex',
              background: 'var(--bg-muted)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              padding: '0.25rem',
              marginBottom: '1.5rem',
            }}>
              {['Sign In', 'Register'].map((tab, i) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => { setIsRegister(i === 1); setError('') }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    borderRadius: 'var(--r-sm)',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    fontFamily: 'var(--font-body)',
                    transition: 'all 0.2s ease',
                    background: (i === 1) === isRegister ? 'var(--bg-surface)' : 'transparent',
                    color: (i === 1) === isRegister ? 'var(--text-1)' : 'var(--text-3)',
                    boxShadow: (i === 1) === isRegister ? 'var(--shadow-xs)' : 'none',
                  }}
                >{tab}</button>
              ))}
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
                {isRegister ? 'Create your account' : 'Welcome back'}
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginTop: '0.25rem' }}>
                {isRegister ? 'Start tracking your subscriptions today' : 'Sign in to your Sublytics dashboard'}
              </p>
            </div>

            {error && (
              <div style={{
                background: 'var(--danger-bg)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 'var(--r-md)',
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.8125rem', fontWeight: 500, color: 'var(--danger)',
              }} className="animate-slide-down">
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--danger)', display: 'inline-block', flexShrink: 0 }} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {isRegister && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.4rem', letterSpacing: '0.02em' }}>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
                    <input type="text" className="input" placeholder="Shreyas Kumar" value={name} onChange={(e) => setName(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.4rem' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
                  <input type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)' }}>Password</label>
                  {!isRegister && <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer' }}>Forgot password?</span>}
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
                  <input type={showPwd ? 'text' : 'password'} className="input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }} required />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}>
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={isLoading} style={{ width: '100%', padding: '0.8rem', marginTop: '0.25rem', fontSize: '0.9375rem', borderRadius: 'var(--r-lg)' }}>
                {isLoading
                  ? <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                  : <>{isRegister ? 'Create Account' : 'Sign In'} <ArrowRight size={16} /></>}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.25rem 0', color: 'var(--text-3)', fontSize: '0.75rem', fontWeight: 600 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              OR
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>

            <button onClick={handleGoogle} disabled={isLoading} style={{
              width: '100%', padding: '0.75rem',
              background: 'var(--bg-surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--r-lg)', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center', gap: '0.65rem',
              fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)',
              fontFamily: 'var(--font-body)', boxShadow: 'var(--shadow-xs)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'var(--shadow-xs)'}
            >
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.62 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.92-2.75 3.48-4.51 6.76-4.51z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.45c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-1.99 3.42-4.92 3.42-8.55z" />
                <path fill="#FBBC05" d="M5.24 10.55c-.24-.72-.37-1.49-.37-2.28s.13-1.56.37-2.28L1.39 3.01C.5 4.81 0 6.85 0 9s.5 4.19 1.39 5.99l3.85-2.99z" />
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.34 1.1-3.96 1.1-3.28 0-5.84-1.76-6.76-4.51L1.69 16.8C3.67 20.69 7.65 23 12 23z" />
              </svg>
              Continue with Google
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '1.25rem' }}>
              By continuing, you agree to our{' '}
              <span style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}>Terms of Service</span>{' & '}
              <span style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}>Privacy Policy</span>
            </p>
          </div>

          {/* Tech stack pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '1.5rem' }}>
            {['React 19', 'Node.js', 'MySQL', 'JWT Auth', 'Recharts'].map((tech) => (
              <span key={tech} style={{
                padding: '0.3rem 0.75rem',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-full)',
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'var(--text-3)',
                boxShadow: 'var(--shadow-xs)',
              }}>{tech}</span>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .login-left  { display: flex !important; }
          .login-right { max-width: 480px !important; border-left: 1px solid var(--border); }
          .mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  )
}
