import React, { useEffect, useRef, useState } from 'react';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthButtonProps {
  compact?: boolean;
}

export const AuthButton: React.FC<AuthButtonProps> = ({ compact = false }) => {
  const { user, loading, signingIn, authError, clearAuthError, signInWithGoogle, signOutUser } =
    useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (loading) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-[76px] rounded-lg border border-[var(--gw-line)] bg-[var(--gw-card)] opacity-60"
      />
    );
  }

  if (!user) {
    return (
      <div className="relative" ref={containerRef}>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          disabled={signingIn}
          className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg text-[13px] font-semibold bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <UserIcon className="w-3.5 h-3.5 text-[var(--gw-soft)]" />
          <span>{signingIn ? 'Signing in…' : compact ? 'Sign in' : 'Sign in'}</span>
        </button>

        {authError && (
          <div
            role="alert"
            className="absolute right-0 mt-2 w-64 rounded-xl border border-[var(--gw-line2)] bg-[var(--gw-card)] p-3 text-[12.5px] text-[var(--gw-ink)] shadow-md z-50"
          >
            <p className="m-0 text-[var(--gw-soft)] leading-snug">{authError}</p>
            <button
              type="button"
              onClick={clearAuthError}
              className="mt-2 text-[12px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || 'Account';
  const firstName = displayName.split(' ')[0];
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={`Account menu for ${displayName}`}
        className="inline-flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-lg bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[13px] font-semibold text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="w-6 h-6 rounded-md object-cover border border-[var(--gw-line)]"
          />
        ) : (
          <span className="w-6 h-6 rounded-md bg-[var(--gw-panel)] border border-[var(--gw-line)] text-[11.5px] font-bold text-[var(--gw-ink)] flex items-center justify-center">
            {initial}
          </span>
        )}
        {!compact && <span className="hidden sm:inline max-w-[96px] truncate">{firstName}</span>}
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--gw-line2)] bg-[var(--gw-card)] p-2 shadow-md z-50"
        >
          <div className="px-2.5 py-2 border-b border-[var(--gw-line)]">
            <div className="text-[13.5px] font-semibold text-[var(--gw-ink)] truncate">
              {displayName}
            </div>
            {user.email && (
              <div className="text-[12px] text-[var(--gw-muted)] truncate">{user.email}</div>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              void signOutUser();
            }}
            className="mt-1 w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:bg-[var(--gw-panel)] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
};
