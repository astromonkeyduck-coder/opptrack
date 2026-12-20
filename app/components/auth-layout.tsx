import type { ReactNode } from 'react';
import { Brand, Pin } from './brand';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="auth-page">
      <div className="auth-story">
        <Brand href="/" />
        <div className="poster-caption">
          <p>
            <Pin /> Florida State University
          </p>
          <div>
            There’s more
            <br />
            <em>to campus.</em>
          </div>
        </div>
      </div>
      <section className="auth-form-panel" aria-labelledby="login-heading">
        <div className="auth-form-content">
          <div className="auth-form-heading">
            <p className="kicker">Opportunity tracker</p>
            <h1 id="login-heading">{title}</h1>
            <p className="subtitle">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
