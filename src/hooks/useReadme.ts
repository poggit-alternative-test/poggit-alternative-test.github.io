import { useEffect, useState } from 'react';

interface UseReadmeResult {
  readme: string | null;
  loading: boolean;
  /** True when no README could be loaded (missing, too large, or the request failed). */
  error: boolean;
}

/** README files larger than this are not rendered (keeps the page responsive). */
const MAX_README_BYTES = 100 * 1024;

// raw.githubusercontent.com is case-sensitive and READMEs come in several spellings.
const README_NAMES = ['README.md', 'readme.md', 'Readme.md'];

/**
 * Fetch a plugin's README straight from its repository (raw.githubusercontent.com,
 * not the rate-limited REST API). Keyed on the plugin id so it only refetches when
 * the user opens a different plugin; the previous plugin's README is always cleared first.
 */
export function useReadme(pluginId: string | undefined): UseReadmeResult {
  const [state, setState] = useState<UseReadmeResult>({ readme: null, loading: false, error: false });

  useEffect(() => {
    setState({ readme: null, loading: false, error: false });
    if (!pluginId) return;

    const controller = new AbortController();
    setState({ readme: null, loading: true, error: false });

    (async () => {
      try {
        // `npm run dev:mock`: sample plugins have no GitHub repo, so serve a sample README.
        if (__USE_MOCK__) {
          const { MOCK_ID_PREFIX, MOCK_README } = await import('@/dev/mock-registry');
          if (pluginId.startsWith(MOCK_ID_PREFIX)) {
            if (!controller.signal.aborted) setState({ readme: MOCK_README, loading: false, error: false });
            return;
          }
        }

        for (const name of README_NAMES) {
          const response = await fetch(`https://raw.githubusercontent.com/${pluginId}/HEAD/${name}`, {
            signal: controller.signal,
          });
          if (!response.ok) continue;

          const text = await response.text();
          setState(
            text.length > MAX_README_BYTES
              ? { readme: null, loading: false, error: true }
              : { readme: text, loading: false, error: false },
          );
          return;
        }
        setState({ readme: null, loading: false, error: true });
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setState({ readme: null, loading: false, error: true });
        }
      }
    })();

    return () => controller.abort();
  }, [pluginId]);

  return state;
}
