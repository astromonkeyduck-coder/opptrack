import Link from 'next/link';
import { ReviewDeck } from '../inbox/review-deck';
import type { InboxRow } from '../inbox/components';
import { Brand, Arrow, Pin } from '../components/brand';
import { NavigationIcon, Skyline } from '../components/app-shell';

// Explicit, public sandbox. No private items, IDs, account details or live source claims.
function example(
  n: number,
  title: string,
  category: string,
  description: string,
  location: string,
  time: string,
): InboxRow {
  return {
    id: 'demo-' + n,
    opportunity_id: 'demo-' + n,
    title,
    location,
    description,
    source_id: 'sample',
    source_health: 'sample',
    source_last_attempt_at: null,
    source_last_success_at: null,
    starts_at: time,
    ends_at: new Date(Date.parse(time) + 3600_000).toISOString(),
    date_precision: 'instant',
    local_start_text: null,
    timezone: 'America/New_York',
    status: 'scheduled',
    categories: [category],
    source_url: null,
    decision: null,
    revision: 1,
    uncertainties: [],
    coverage_note: null,
  };
}
const examples = [
  example(
    1,
    'The future of walkable cities',
    'Public policy',
    'Explore how housing, transit, and local businesses shape a neighborhood on a guided campus walk.',
    'Campus green',
    '2027-01-12T20:00:00Z',
  ),
  example(
    2,
    'Chamber music at dusk',
    'Music',
    'A student ensemble performs a short program for piano and strings.',
    'Recital hall',
    '2027-01-13T23:30:00Z',
  ),
  example(
    3,
    'Undergraduate research open house',
    'Research',
    'Meet student researchers and explore projects in economics and engineering.',
    'Student union',
    '2027-01-14T18:00:00Z',
  ),
  example(
    4,
    'Acoustic night',
    'Concert',
    'Student songwriters share original sets in an intimate evening showcase.',
    'Campus theater',
    '2027-01-15T23:00:00Z',
  ),
];

export default function Preview() {
  return (
    <div className="app-shell sample-shell">
      <aside className="app-sidebar">
        <Brand href="/" />
        <nav className="app-nav" aria-label="Preview">
          <p className="nav-label">Sample workspace</p>
          <a className="app-nav-link" aria-current="page" href="#discover">
            <NavigationIcon section="discover" />
            Discover
          </a>
          <a className="app-nav-link" href="#preview-saved">
            <NavigationIcon section="saved" />
            Saved
          </a>
          <a className="app-nav-link" href="#schedule-panel">
            <NavigationIcon section="calendar" />
            Your schedule
          </a>
        </nav>
        <div className="app-sidebar-bottom">
          <Skyline />
          <p className="campus-label">
            <Pin />
            Florida State University
          </p>
        </div>
        <Link href="/" className="preview-return">
          Sign in <Arrow />
        </Link>
      </aside>
      <main className="app-main" id="discover">
        <div className="workspace-heading">
          <div className="page-heading">
            <p className="kicker">Interactive preview</p>
            <h1>Discover</h1>
          </div>
          <Link href="/" className="button-primary">
            Sign in <Arrow />
          </Link>
        </div>
        <ReviewDeck rows={examples} sample savedRows={[]} page={1} total={examples.length} />
      </main>
    </div>
  );
}
