import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="scg-page-header">
      <div>
        <h1 className="scg-page-title">{title}</h1>
        <p className="scg-page-description">{description}</p>
      </div>
      {actions ? <div className="scg-actions">{actions}</div> : null}
    </header>
  );
}
