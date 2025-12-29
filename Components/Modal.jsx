function Modal({ open, onClose, title, children, footer, maxWidth, showCloseIcon }){
  if (!open) return null;
  const panelWidthClass = maxWidth || 'sm:max-w-lg';
  const showHeaderClose = showCloseIcon !== false;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} aria-label="close" />
      <div className={"relative bg-surface rounded-t-2xl sm:rounded-2xl w-full " + panelWidthClass + " shadow-soft border border-base m-0 sm:m-4"}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-base">
          <h2 className="font-bold">{title}</h2>
          {showHeaderClose && (
            <button
              type="button"
              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={onClose}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>
        <div className="p-4">{children}</div>
        {footer && <div className="px-4 py-3 border-t border-base flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
