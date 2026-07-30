"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose(): void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="scg-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="scg-card scg-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="scg-modal-header">
          <div>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <button type="button" className="scg-button scg-button-ghost" onClick={onClose} aria-label="Fechar">
            <X size={16} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
