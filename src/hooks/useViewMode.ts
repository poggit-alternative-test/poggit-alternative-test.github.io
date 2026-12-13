import { useCallback, useState } from 'react';

export type ViewMode = 'list' | 'grid';

const STORAGE_KEY = 'axolotl-plugin-view';

function read(): ViewMode {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid'; // storage blocked (private mode, strict settings): just don't remember
  }
}

/** How the plugin list is shown (rows or cards). Cards by default; the choice is remembered on this device only. */
export function useViewMode(): [ViewMode, (mode: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>(read);
  const update = useCallback((next: ViewMode) => {
    setMode(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* not remembered, still works for this visit */
    }
  }, []);
  return [mode, update];
}
