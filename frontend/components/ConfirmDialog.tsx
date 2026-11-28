'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** In-app confirmation for destructive actions; native dialog keeps focus trapped. */
export default function ConfirmDialog({
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    // The safe choice takes focus so Enter never deletes by accident.
    cancel.current?.focus();
  }, []);

  return (
    <dialog
      className="edition-dialog confirm-dialog"
      ref={dialog}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <div id="confirm-body">{children}</div>
      <div className="actions">
        <button ref={cancel} type="button" className="secondary" onClick={onClose}>
          Keep it
        </button>
        <button
          type="button"
          className="confirm-danger"
          onClick={() => {
            onClose();
            onConfirm();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
