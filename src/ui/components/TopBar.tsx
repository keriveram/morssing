import type { ComponentChildren } from 'preact';
import { navigate, type Route } from '../state';
import { BackIcon } from './Icons';

export function TopBar({
  title,
  back = { name: 'home' },
  children,
}: {
  title: string;
  back?: Route | null;
  children?: ComponentChildren;
}) {
  return (
    <header class="topbar">
      {back && (
        <button class="icon-btn" aria-label="Volver" onClick={() => navigate(back)}>
          <BackIcon />
        </button>
      )}
      <h2>{title}</h2>
      {children}
    </header>
  );
}
