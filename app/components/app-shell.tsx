import type { ReactNode } from 'react';
import Link from 'next/link';
import { signOut } from '../actions';
import { Brand, Pin } from './brand';

type Section =
  | 'discover'
  | 'saved'
  | 'instagram'
  | 'intake'
  | 'sources'
  | 'deadlines'
  | 'extractions'
  | 'calendar';

const navigation: { section: Section; href: string; label: string }[] = [
  { section: 'discover', href: '/inbox', label: 'Discover' },
  { section: 'saved', href: '/inbox?decision=save', label: 'Saved' },
  { section: 'deadlines', href: '/deadlines', label: 'Deadlines & tickets' },
  { section: 'instagram', href: '/instagram', label: 'Instagram' },
  { section: 'intake', href: '/intake', label: 'Add opportunity' },
  { section: 'extractions', href: '/extractions', label: 'Flyer details' },
  { section: 'sources', href: '/sources', label: 'Sources' },
];

export function NavigationIcon({ section }: { section: Section }) {
  const paths: Record<Section, ReactNode> = {
    discover: (
      <>
        <circle cx="12" cy="12" r="9.5" />
        <path d="m16.5 7.5-2.8 6.2-6.2 2.8 2.8-6.2Z" />
      </>
    ),
    deadlines: (
      <>
        <path d="M6 3h12M6 21h12M7 3v4c0 2 2.5 3.5 5 5-2.5 1.5-5 3-5 5v4M17 3v4c0 2-2.5 3.5-5 5 2.5 1.5 5 3 5 5v4" />
        <path d="M8 6h8M9 18h6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4M17 3v4M3 10h18M8 15l3 3 5-5" />
      </>
    ),
    saved: <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z" />,
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.2" cy="6.8" r=".55" />
      </>
    ),
    intake: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
    extractions: (
      <>
        <path d="M5 2.5h9l5 5V21H5zM14 2.5v5h5M9 12h6M9 16h4" />
      </>
    ),
    sources: (
      <>
        <circle cx="5.2" cy="18.7" r="1.6" />
        <path d="M4 10a10 10 0 0 1 10 10M4 4a16 16 0 0 1 16 16" />
      </>
    ),
  };
  return (
    <svg className="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      {paths[section]}
    </svg>
  );
}

function SignOut() {
  return (
    <form action={signOut}>
      <button className="app-signout" type="submit">
        <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19">
          <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m-1-8h12m-5-5 5 5-5 5" />
        </svg>
        Sign out
      </button>
    </form>
  );
}

// Fine line drawings echo the printed campus scenes on the event cards.
export function Skyline() {
  return (
    <svg className="skyline" aria-hidden="true" viewBox="0 0 240 105">
      <g transform="translate(120 0)">
        <circle r="37" cy="53" strokeDasharray="1 2" />
        <path d="M-28 62V29h-3V18h6v5h6v-5h6v5h8v-5h10v5h8v-5h6v5h6v-5h6v11h-3v33M-31 29h62M-28 33h56M-22 33v23M22 33v23M-18 55V36h36v19M-10 36v18M-3 36v18M3 36v18M10 36v18" />
        <path d="M-32 90V60l32-9 32 9v30m-64-24 32-9 32 9m-51 24V75q0-8 19-13 19 5 19 13v15m-33 0V77q0-7 14-10 14 3 14 10v13m-14-22v22m-14-10h28M-25 65v25m50-25v25M-36 94h72M-41 98h82" />
        {[1, -1].map((n) => (
          <g key={n} transform={`scale(${n} 1)`}>
            <path d="M32 60h8V49h4V39h4v10h5v31h7V62h33l9 11h16M32 90h85m-64-18h64M60 62l9-12h17l10 12M41 54h12M42 59h6v17h-6zm18 17h8v9h-8zm15 0h8v9h-8zm15 0h8v9h-8z" />
            <path d="M105 87q-2-30 0-44m-1 0Q92 32 84 43q13-4 20 0-15-2-17 11 10-11 17-11-9 2-7 13 3-10 7-13 11 3 10 16 6-10-8-16 10-9 19 0-7-13-20-1 1-11-7-14 6 9 6 15" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function AppShell({ active, children }: { active: Section; children: ReactNode }) {
  const calendarOn = process.env.CALENDAR_WRITES_ENABLED === 'true';
  const items = calendarOn
    ? [...navigation, { section: 'calendar' as const, href: '/calendar', label: 'Calendar approvals' }]
    : navigation;
  const menu = (start: number, end?: number, compact = false) =>
    items.slice(start, end).map((item) => (
      <Link
        key={item.section}
        href={item.href}
        className="app-nav-link"
        aria-current={active === item.section ? 'page' : undefined}
      >
        <NavigationIcon section={item.section} />
        <span>{compact && item.section === 'deadlines' ? 'Deadlines' : item.label}</span>
      </Link>
    ));
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <aside className="app-sidebar">
        <Brand />
        <nav className="app-nav" aria-label="Main navigation">
          <p className="nav-label">Explore</p>
          {menu(0, 4)}
          <p className="nav-label">Workspace</p>
          {menu(4)}
        </nav>
        <div className="app-sidebar-bottom">
          <Skyline />
          <p className="campus-label">
            <Pin />
            Florida State University
          </p>
          <SignOut />
        </div>
        <details className="mobile-menu">
          <summary aria-label="All sections">
            <span>{items.find((i) => i.section === active)?.label}</span>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="M3 5h14M3 10h14M3 15h14" />
            </svg>
          </summary>
          <nav aria-label="All sections">
            {menu(0)}
            <SignOut />
          </nav>
        </details>
      </aside>
      <nav className="mobile-tabs" aria-label="Quick navigation">
        {menu(0, 3, true)}
      </nav>
      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
