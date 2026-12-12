import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type ZoloTheme = 'dark' | 'light';
const STORAGE_KEY = 'zolo-theme';

export function getCurrentTheme(): ZoloTheme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme: ZoloTheme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage unavailable — theme still applies for this session */
  }
}

/** Keeps every toggle instance in sync, whichever one was tapped. */
export function useZoloTheme(): [ZoloTheme, () => void] {
  const [theme, setTheme] = useState<ZoloTheme>(getCurrentTheme);

  useEffect(() => {
    setTheme(getCurrentTheme());
    const observer = new MutationObserver(() => setTheme(getCurrentTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
        applyTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      observer.disconnect();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggle = () => applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
  return [theme, toggle];
}

interface ThemeToggleProps {
  className?: string;
  /** Show a text label next to the icon (sidebar / mobile menu rows). */
  withLabel?: boolean;
}

export function ThemeToggle({ className = '', withLabel = false }: ThemeToggleProps) {
  const [theme, toggle] = useZoloTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
      className={`zolo-theme-toggle ${className}`}
    >
      <span className="zolo-theme-toggle-icon" aria-hidden="true">
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </span>
      {withLabel && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
