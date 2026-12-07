import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Small bottom sheet for picking a colour or capacity before adding to the cart.
export default function OptionSheet({ title, name, close, closeLabel, children }) {
  const panel = useRef(null);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    panel.current?.querySelector('button:not([disabled])')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [close]);
  return createPortal(
    <div className="aram-pick-backdrop" onClick={close}>
      <div ref={panel} className="aram-pick-panel" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="aram-pick-head">
          <div><strong>{title}</strong><small>{name}</small></div>
          <button type="button" className="aram-pick-close" onClick={close}>{closeLabel}</button>
        </div>
        <div className="aram-pick-list">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
