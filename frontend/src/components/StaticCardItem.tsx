"use client";

import type { Card } from "../lib/kanban";

export default function StaticCardItem(props: { card: Card; onDelete: () => void }) {
  const { card, onDelete } = props;

  return (
    <article
      data-testid={`card-${card.id}`}
      className="rounded-lg bg-accent/10 p-3 ring-1 ring-accent/30"
      aria-roledescription="card"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-navy">{card.title}</h3>
          <p className="mt-1 line-clamp-3 text-xs text-muted">{card.details}</p>
        </div>
        <button
          type="button"
          data-testid={`delete-card-${card.id}`}
          onClick={onDelete}
          className="rounded-md bg-secondary px-2 py-1 text-xs font-semibold text-white"
          aria-label={`Delete card ${card.title}`}
        >
          Delete
        </button>
      </div>

      <div className="mt-2">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-primary">Drag</div>
      </div>
    </article>
  );
}

