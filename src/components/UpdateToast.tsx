import { AnimatePresence, motion } from 'motion/react';
import { useRegisterSW } from 'virtual:pwa-register/react';

// Tells the student when a new version (or new questions) is ready, instead of reloading under them.
export default function UpdateToast() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();
  return (
    <AnimatePresence>
      {needRefresh && (
        <motion.div
          role="status"
          initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
          className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3 pl-4 shadow-2xl md:bottom-6"
        >
          <p className="flex-1 text-sm">A new version of Exam Prep is ready.</p>
          <button type="button" onClick={() => setNeedRefresh(false)} className="h-10 rounded-xl px-3 text-sm text-muted">Later</button>
          <button type="button" onClick={() => updateServiceWorker(true)} className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink">Refresh</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
