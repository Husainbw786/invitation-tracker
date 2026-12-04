import { useRef, useState } from 'react'
import { CheckCircle, ChatCircleText, EnvelopeSimple, ShieldCheck, UsersThree, Warning, X } from '@phosphor-icons/react'
import { resetPassword, signIn, signInWithGoogle, signUp } from '../lib/auth.js'
import InstallButton from './InstallButton.jsx'
import Logo from './Logo.jsx'
import EventPreview from './EventPreview.jsx'
import '../landing.css'

const COPY = {
  signin: { title: 'Welcome back', sub: 'Sign in to see your guest lists.', button: 'Sign in' },
  signup: { title: 'Create your account', sub: 'Free. Takes a few seconds.', button: 'Create account' },
  reset: { title: 'Reset password', sub: 'We will email you a link to choose a new one.', button: 'Send reset link' },
}

const EVENT_KINDS = ['Weddings', 'Engagements', 'Eid', 'Birthdays', 'Aqiqah', 'Baby showers', 'Housewarmings']

const STEPS = [
  ['Add your families', 'Type them in, or tick many at once from your phone’s contacts.'],
  ['Send RSVP links', 'Each family gets a private link on WhatsApp. No app or account for them.'],
  ['Watch the headcount', 'Men, women and children, per city and per function, ready for the caterer.'],
]

const FEATURES = [
  [EnvelopeSimple, 'Invitation delivery', 'Track each card from the first draft to delivery. Filter by city when it’s time to head out.'],
  [ChatCircleText, 'Guest replies', 'Share private RSVP links on WhatsApp. See who is coming and how many places to set.'],
  [UsersThree, 'Shared planning', 'Invite family members to edit or view the list. Everyone sees the latest headcount.'],
]

// Google's own four-colour "G", as its sign-in buttons show it.
function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  )
}

// Auth state stays mounted when the dialog is closed.
export default function AuthScreen({ onSession }) {
  const [mode, setMode] = useState('signin') // signin | signup | reset
  const dialog = useRef(null)
  const pressedOnBackdrop = useRef(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const copy = COPY[mode]

  function switchTo(next) {
    setMode(next)
    setError('')
    setInfo('')
  }

  function open(next) {
    switchTo(next)
    dialog.current?.showModal()
  }

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setError('')
    setInfo('')
    if (!email.trim()) return setError('Enter your email.')
    if (mode !== 'reset' && !password) return setError('Enter your password.')
    if (mode === 'signup' && !name.trim()) return setError('Enter your name, so helpers know who you are.')
    if (mode === 'signup' && password.length < 6) return setError('Choose a password of at least 6 characters.')
    setBusy(true)
    if (mode === 'reset') {
      const result = await resetPassword(email)
      setBusy(false)
      if (result.error) return setError(result.error)
      setInfo('If there is an account for this email, a link to choose a new password is on its way. Check your inbox (and spam).')
      return
    }
    const result = mode === 'signup' ? await signUp(name, email, password) : await signIn(email, password)
    setBusy(false)
    if (result.error) return setError(result.error)
    onSession(result.session)
  }

  async function google() {
    if (busy) return
    setError('')
    setBusy(true)
    const result = await signInWithGoogle()
    setBusy(false)
    if (result.error) return setError(result.error)
    if (result.session) onSession(result.session)
  }

  return (
    <div className="landing flow-landing">
      <header className="pitch-top">
        <div className="pitch-inner">
          <nav className="pitch-masthead" aria-label="Main">
            <a className="brand-row" href="/" aria-label="Invitations home">
              <Logo className="brand-mark" />
              <span className="brand-name">Invitations</span>
            </a>
            <div className="mast-links">
              <a href="#how">How it works</a>
              <a href="#features-heading">Features</a>
            </div>
            <button type="button" className="btn pitch-signin" onClick={() => open('signin')}>Sign in</button>
          </nav>
        </div>
      </header>

      <main className="pitch">
        <EventPreview>
          <div className="pitch-intro">
            <p className="pitch-eyebrow">Guest lists for every event</p>
            <h1 className="pitch-title">You’re invited.<br /><em>Who’s coming?</em></h1>
            <p className="pitch-lead">From the first invitation to the final headcount, keep every guest and reply on one shared list.</p>
            <div className="pitch-ctas">
              <button type="button" className="btn cap-button" onClick={() => open('signup')}>
                Create your guest list
              </button>
              <a className="btn tour-link" href="#event-preview">Try the guest list</a>
            </div>
            <p className="pitch-note">Free. On Android and in any browser.</p>
          </div>
        </EventPreview>

        <section className="band band-dark" aria-labelledby="events-heading">
          <p id="events-heading" className="pitch-eyebrow">Made for every kind of event</p>
          <ul className="event-kinds">
            {EVENT_KINDS.map((kind) => <li key={kind}>{kind}</li>)}
          </ul>
        </section>

        <section id="how" className="band band-green" aria-labelledby="how-heading">
          <div className="pitch-inner">
            <h2 id="how-heading" className="band-title">Every reply, <em>in one place</em></h2>
            <p className="band-lead">No more counting heads on paper. Guests answer on WhatsApp, and your list updates by itself.</p>
            <ol className="steps">
              {STEPS.map(([title, text], i) => (
                <li key={title} className={i === 1 ? 'step step-accent' : 'step'}>
                  <span className="step-number">{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="pitch-inner pitch-section" aria-labelledby="features-heading">
          <div>
            <p className="pitch-eyebrow">Built for families</p>
            <h2 id="features-heading" className="pitch-h2">Plan together,<br /><em>on every phone.</em></h2>
            <p className="pitch-lead">Add family as editors or viewers. Everyone sees the same list, live.</p>
          </div>
          <ul className="features">
            {FEATURES.map(([Icon, title, text]) => (
              <li key={title} className="feature">
                <span className="feature-icon" aria-hidden="true"><Icon size={22} /></span>
                <span>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="pitch-inner" aria-labelledby="start-heading">
          <div className="closing-card">
            <h2 id="start-heading" className="band-title">Start with <em>your next event.</em></h2>
            <button type="button" className="btn tour-link" onClick={() => open('signup')}>Create your guest list</button>
          </div>
        </section>
      </main>

      <footer className="pitch-inner pitch-foot">
        <p><ShieldCheck size={18} aria-hidden="true" /> <span>Your lists are private. Only you and the people you add can see them.</span></p>
        <a href="/privacy.html">Privacy policy</a>
      </footer>

      <dialog
        ref={dialog}
        className="auth-panel"
        aria-labelledby="auth-title"
        onPointerDown={(e) => (pressedOnBackdrop.current = e.target === e.currentTarget)}
        onClick={(e) => {
          if (pressedOnBackdrop.current && e.target === e.currentTarget) dialog.current.close()
          pressedOnBackdrop.current = false
        }}
      >
        <form className="auth-card" onSubmit={submit} noValidate>
          <button type="button" className="close-btn sheet-close" onClick={() => dialog.current.close()} aria-label="Close">
            <X />
          </button>
          <h2 id="auth-title" className="auth-title">{copy.title}</h2>
          <p className="auth-sub">{copy.sub}</p>

          {mode !== 'reset' && (
            <>
              <button type="button" className="btn btn-block" onClick={google} disabled={busy}>
                <GoogleG />
                Continue with Google
              </button>
              <p className="divider">or</p>
            </>
          )}

          {mode === 'signup' && (
            <label className="field">
              <span>Your name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sara Khan"
                autoComplete="name"
              />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          {mode !== 'reset' && (
            <div className="field">
              <div className="label-row">
                <label htmlFor="auth-password">Password</label>
                {mode === 'signin' && (
                  <button type="button" className="link-btn" onClick={() => switchTo('reset')}>
                    Forgot?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : '••••••••'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
            </div>
          )}

          {error && (
            <p className="form-error" role="alert">
              <Warning size={16} weight="fill" /> {error}
            </p>
          )}
          {info && (
            <p className="field-note ok" role="status">
              <CheckCircle size={16} weight="fill" />
              <span>{info}</span>
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy} aria-busy={busy}>
            {busy ? 'Please wait...' : copy.button}
          </button>

          <p className="auth-switch">
            {mode === 'signin' ? (
              <>
                New here?{' '}
                <button type="button" className="link-btn" onClick={() => switchTo('signup')}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                {mode === 'signup' ? 'Already have an account? ' : ''}
                <button type="button" className="link-btn" onClick={() => switchTo('signin')}>
                  {mode === 'signup' ? 'Sign in' : 'Back to sign in'}
                </button>
              </>
            )}
          </p>
          <InstallButton className="btn btn-small btn-ghost auth-install" />
        </form>
      </dialog>
    </div>
  )
}
