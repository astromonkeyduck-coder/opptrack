import Link from 'next/link';

export function Compass() {
  return (
    <svg className="compass" aria-hidden="true" width="38" height="38" viewBox="0 0 40 40" strokeWidth="1.5">
      <circle cx="20" cy="20" r="16.8" />
      <path d="M20 1v5m0 28v5M1 20h5m28 0h5" />
      <path d="M30.8 9.2 23.9 24 9.2 30.8 16 16z" fill="currentColor" stroke="none" />
      <path d="m16.9 17 6.1 6.1-10.8 4.7z" fill="var(--compass-core,#52172d)" stroke="none" />
      <circle cx="20" cy="20" r="2" fill="var(--compass-core,#52172d)" stroke="currentColor" />
    </svg>
  );
}

export function Brand({ href = '/inbox' }: { href?: string }) {
  return (
    <Link className="wordmark" href={href}>
      <Compass />
      <span>
        opptrack
        <span className="wordmark-dot" aria-hidden="true">
          .
        </span>
      </span>
    </Link>
  );
}

export function Pin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19">
      <path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.8" />
    </svg>
  );
}
export function Plus() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path d="M10 3v14M3 10h14" />
    </svg>
  );
}
export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
      <circle cx="10.4" cy="10.4" r="7.2" />
      <path d="m16 16 5 5" />
    </svg>
  );
}
export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
}
