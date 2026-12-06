import { useState } from 'react';

/** The four screens the personal area can show. */
export type PersonalScreen = 'with-permissions' | 'has-env' | 'no-env' | 'no-permissions';

const SCREEN_OPTIONS: Array<{ id: PersonalScreen; label: string }> = [
  { id: 'with-permissions', label: 'עם הרשאות' },
  { id: 'has-env', label: 'יש סביבה, אין הרשאות' },
  { id: 'no-env', label: 'אין סביבה' },
  { id: 'no-permissions', label: 'אין הרשאות' },
];

const STORAGE_KEY = 'chief-personal-screen';
const isScreen = (value: string | null): value is PersonalScreen => SCREEN_OPTIONS.some(o => o.id === value);

/** Reads ?screen=<id> from the URL, else the last choice in this browser tab, else the regular screen. */
const readInitialScreen = (): PersonalScreen => {
  const fromUrl = new URLSearchParams(window.location.search).get('screen');
  try {
    if (isScreen(fromUrl)) sessionStorage.setItem(STORAGE_KEY, fromUrl);
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return isScreen(stored) ? stored : 'with-permissions';
  } catch {
    return isScreen(fromUrl) ? fromUrl : 'with-permissions';
  }
};

// Read ?screen= as soon as the app loads, before in-app navigation drops it from the URL.
readInitialScreen();

/** Demo-only: which screen is shown. Until real permissions are wired in, it comes from the switcher. */
export const useDemoScreen = () => {
  const [screen, setScreen] = useState<PersonalScreen>(readInitialScreen);
  const pick = (next: PersonalScreen) => {
    setScreen(next);
    try { sessionStorage.setItem(STORAGE_KEY, next); } catch { /* storage blocked — keep it in memory only */ }
  };
  return [screen, pick] as const;
};

type ScreenSwitcherProps = {
  value: PersonalScreen;
  onChange: (screen: PersonalScreen) => void;
};

/** Demo-only floating switcher, bottom-left, always visible. */
export const ScreenSwitcher = ({ value, onChange }: ScreenSwitcherProps) => (
  <div className="fixed bottom-5 left-5 z-[9000] flex items-center gap-1 rounded-2xl bg-white/90 backdrop-blur border border-gray-200 shadow-lg p-1.5">
    <span className="text-[11px] text-gray-400 px-1.5">תצוגה</span>
    {SCREEN_OPTIONS.map(({ id, label }) => (
      <button key={id} data-demo={id} onClick={() => onChange(id)}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${value === id ? 'bg-[#1B3A6B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
        {label}
      </button>
    ))}
  </div>
);
