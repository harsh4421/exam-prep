// Rotating word with a highlighter stroke. Inspired by React Bits "Rotating Text"; written from scratch for this site.
import { AnimatePresence, motion} from 'motion/react';
import { useReducedMotion } from '../../lib/motion';
import { useEffect, useState } from 'react';

export default function RotatingText({ words, interval = 2200 }: { words: string[]; interval?: number }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval, reduce]);
  return (
    <span className="relative inline-grid align-bottom" aria-live="off">
      <span className="sr-only">{words.join(' ')}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i]}
          aria-hidden="true"
          className="hl hl-sweep col-start-1 row-start-1 whitespace-nowrap"
          initial={{ y: '0.6em', opacity: 0, filter: 'blur(6px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-0.6em', opacity: 0, filter: 'blur(6px)' }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
