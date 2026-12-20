// Pages load as separate files. After a new deploy, an open tab may ask for a
// file that no longer exists: reload once to pick up the new version, and if
// that still fails, let the crash screen show the error instead of looping.
const MARK = 'mcq:reloaded';

export function loadPage<T>(load: () => Promise<T>, reload: () => void = () => location.reload()): Promise<T> {
  return load().then(
    (page) => {
      sessionStorage.removeItem(MARK);
      return page;
    },
    (error) => {
      if (sessionStorage.getItem(MARK)) throw error;
      sessionStorage.setItem(MARK, '1');
      reload();
      return new Promise<T>(() => {});
    },
  );
}
