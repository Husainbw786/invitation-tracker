import { useRef, useState } from 'react'
import { Baby, Cake, Check, CheckCircle, Diamond, FlowerLotus, Heart, House, MoonStars, ShieldCheck, Warning, X } from '@phosphor-icons/react'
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

const EVENT_KINDS = [
  [Heart, 'Weddings'], [Diamond, 'Engagements'], [MoonStars, 'Eid'], [Cake, 'Birthdays'],
  [Baby, 'Aqiqah'], [FlowerLotus, 'Baby showers'], [House, 'Housewarmings'],
]

// WhatsApp's own mark (Simple Icons, CC0), shown where the app sends RSVPs on WhatsApp.
function WhatsAppLogo() {
  return (
    <svg className="wa-logo" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  )
}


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
              <a href="#event-preview">Try it</a>
              <a href="#features">Features</a>
            </div>
            <button type="button" className="btn pitch-signin" onClick={() => open('signin')}>Sign in</button>
          </nav>
        </div>
      </header>

      <main className="pitch">
        <EventPreview>
          <div className="pitch-intro">
            <a className="pitch-pill" href="#event-preview">See it working <span aria-hidden="true">→</span></a>
            <h1 className="pitch-title">
              You’re invited.<br />Who’s{' '}
              <span className="title-chip"><span className="title-chip-tick" aria-hidden="true"><Check weight="bold" /></span><em>coming</em></span>?
            </h1>
            <p className="pitch-lead">Guest lists, WhatsApp RSVPs and the final headcount for weddings, Eid and every family event.</p>
            <div className="pitch-ctas">
              <button type="button" className="btn cap-button" onClick={() => open('signup')}>
                Create your guest list
              </button>
              <a className="btn tour-link" href="#event-preview">Try the guest list</a>
            </div>
            <p className="pitch-note">Free. No app needed for your guests.</p>
          </div>
        </EventPreview>

        <section className="band band-dark" aria-labelledby="events-heading">
          <p id="events-heading" className="pitch-eyebrow">Made for every kind of event</p>
          <ul className="event-kinds">
            {EVENT_KINDS.map(([Icon, kind]) => (
              <li key={kind}><Icon aria-hidden="true" />{kind}</li>
            ))}
          </ul>
        </section>

        <section id="features" className="pitch-inner bento-section" aria-labelledby="features-heading">
          <div className="bento-head">
            <h2 id="features-heading" className="pitch-h2">From the first card<br /><em>to the last plate.</em></h2>
            <p>One shared list for the whole family. Everyone sees the same names, replies and numbers, live.</p>
          </div>
          <div className="bento">
            <article className="bento-card bento-wide">
              <div className="wa-chat" aria-hidden="true">
                <span className="wa-label"><WhatsAppLogo /> WhatsApp · Malik Family</span>
                <span className="wa-bubble">You’re invited to Rahul weds Twinkle. Tap to reply.</span>
                <span className="wa-reply">Coming, 3 people <Check weight="bold" /></span>
              </div>
              <span className="wa-button" aria-hidden="true"><WhatsAppLogo /> Send RSVP on WhatsApp</span>
              <h3>RSVPs on WhatsApp</h3>
              <p>Each family gets a private link. They answer in seconds, no app or account, and your list updates by itself.</p>
            </article>
            <article className="bento-card bento-lavender">
              <p className="bento-number">118</p>
              <p className="bento-label">People coming</p>
              <h3>The caterer’s number</h3>
              <p>Men, women and children, per function: mehndi, nikah, reception.</p>
            </article>
            <article className="bento-card">
              <div className="city-chips" aria-hidden="true">
                <span className="on">Indore 18</span><span>Mumbai 10</span><span>Pune 8</span>
              </div>
              <h3>Deliver by city</h3>
              <p>Pending, card written, delivered. One tap moves a family along.</p>
            </article>
            <article className="bento-card bento-wide bento-forest">
              <div className="avatars" aria-hidden="true"><span>H</span><span>Z</span><span>A</span></div>
              <div>
                <h3>Plan it together</h3>
                <p>Add family as editors or viewers. Pick guests straight from your phone’s contacts, many at once.</p>
              </div>
            </article>
          </div>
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
