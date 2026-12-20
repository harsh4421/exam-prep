import { useEffect } from 'react';

export const DEFAULT_TITLE = 'sprint · MCQ practice';

// Sets the browser tab title for a page and puts the site title back when the page closes,
// so going home after a mock doesn't leave "Mock exam · …" in the tab.
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title;
    return () => { document.title = DEFAULT_TITLE; };
  }, [title]);
}
