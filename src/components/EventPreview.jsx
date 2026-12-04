import { useState } from 'react'
import { ChartBar, UsersThree } from '@phosphor-icons/react'
import { defaultSettings, wordsFor } from '../lib/eventTypes.js'
import Dashboard from './Dashboard.jsx'
import GuestList, { EMPTY_FILTERS } from './GuestList.jsx'
import Logo from './Logo.jsx'

const event = {
  name: 'Rahul weds Twinkle',
  type: 'wedding',
  venue: 'Pune',
  date: '2026-12-20',
  settings: { ...defaultSettings('wedding'), rsvp: { on: true } },
}
const guests = [
  { id: 'baghwala', name: 'Baghwala Family', city: 'Mumbai', memberCount: 4, cardStatus: 'delivered' },
  { id: 'lightwala', name: 'Lightwala Family', city: 'Pune', memberCount: 3, cardStatus: 'written' },
  { id: 'sharma', name: 'Sharma Family', city: 'Surat', memberCount: 5, cardStatus: 'pending' },
  { id: 'malik', name: 'Malik Family', city: 'Pune', memberCount: 2, cardStatus: 'delivered' },
].map(guest => ({ ...guest, phone: '', notes: '', members: [], tags: ['Reception'] }))
const replies = {
  baghwala: { response: { status: 'yes', people: 4, functions: ['Reception'] } },
  lightwala: { response: { status: 'maybe', people: 3, functions: [] } },
  sharma: { response: null },
  malik: { response: null },
}
const words = wordsFor(event)

// The landing page's hero (passed in as children) and, right under it, the
// real app working on a sample event, framed like an app window: the guest
// list and the overview are the same components the app uses.
export default function EventPreview({ children }) {
  const [view, setView] = useState('list')
  const [filters, setFilters] = useState(EMPTY_FILTERS)

  function showGuests(patch) {
    setFilters({ ...EMPTY_FILTERS, ...patch })
    setView('list')
  }

  return (
    <>
      <section className="pitch-inner pitch-hero" aria-label="Invitations">
        {children}
      </section>
      <section id="event-preview" aria-label="Try the app on a sample event" className="product-frame">
        <div className="product-window">
          <nav className="product-side" aria-label="Sample event views">
            <span className="product-brand"><Logo className="brand-mark" />Invitations</span>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><UsersThree size={18} /> Guest list</button>
            <button type="button" aria-pressed={view === 'overview'} onClick={() => setView('overview')}><ChartBar size={18} /> Overview</button>
          </nav>
          <div className="product-main">
            <header className="product-head">
              <h2>{event.name}</h2>
              <p>Wedding, Sun 20 Dec, {event.venue}. A sample event: try it.</p>
            </header>
            {view === 'list' ? (
              <GuestList event={event} words={words} guests={guests} rsvps={replies} cities={['Mumbai', 'Pune', 'Surat']}
                tags={['Reception']} filters={filters} setFilters={setFilters} canEdit={false} />
            ) : (
              <Dashboard event={event} words={words} guests={guests} rsvps={replies} canEdit={false}
                isOwner={false} onDrillDown={showGuests} />
            )}
          </div>
        </div>
      </section>
    </>
  )
}
