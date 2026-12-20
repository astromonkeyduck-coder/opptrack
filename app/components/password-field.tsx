'use client';
import { useState } from 'react';
import Link from 'next/link';

export function PasswordField() {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-field">
      <div className="password-label">
        <label htmlFor="password">Password</label>
        <Link href="/recovery">Forgot password?</Link>
      </div>
      <div className="password-input">
        <input
          id="password"
          name="password"
          type={visible ? 'text' : 'password'}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          maxLength={1024}
        />
        <button
          type="button"
          className="icon-button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24">
            <path d="M2 12s3.4-7 10-7 10 7 10 7-3.4 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
