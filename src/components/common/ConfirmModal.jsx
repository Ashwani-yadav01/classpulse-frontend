import React from 'react';
import { Modal } from './Modal';

export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  loading = false,
}) => {
  const confirmClasses =
    confirmVariant === 'danger'
      ? 'bg-error hover:bg-error/90 text-on-error'
      : 'bg-primary hover:bg-primary-container text-on-primary';

  return (
    <Modal isOpen={isOpen} onClose={loading ? () => {} : onClose} title={title} maxWidth="440px">
      <div className="space-y-5">
        <p className="font-body-sm text-body-sm text-text-secondary leading-relaxed break-words [overflow-wrap:anywhere]">
          {message}
        </p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary font-label-md text-label-md font-semibold border border-border-neutral transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg font-label-md text-label-md font-bold shadow-xs transition-colors disabled:opacity-50 cursor-pointer ${confirmClasses}`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
