import { useEffect, useRef } from 'react';
import FoldSend from '../../components/ui/FoldSend';

export default function ConfirmDialog({ open, title, body, confirm, danger, send, onConfirm, onClose }: {
  open: boolean; title: string; body: string; confirm: string; danger?: boolean; send?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="m-auto w-[min(92vw,26rem)] rounded-3xl border border-line bg-surface p-0 text-text backdrop:bg-overlay backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="mt-2 text-muted">{body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="h-11 rounded-xl border border-line px-4 font-semibold">Cancel</button>
          {send ? (
            <FoldSend onSend={() => { onConfirm(); onClose(); }} className="btn-primary h-11 rounded-xl px-4">{confirm}</FoldSend>
          ) : (
            <button
              type="button"
              onClick={() => { onConfirm(); onClose(); }}
              className={`h-11 rounded-xl px-4 font-semibold ${danger ? 'btn-danger' : 'btn-primary'}`}
            >
              {confirm}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
