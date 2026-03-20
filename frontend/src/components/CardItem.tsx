"use client";

import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import type { Card } from "../lib/kanban";
import type { CSSProperties } from "react";

export default function CardItem(props: { card: Card; columnId: string; onDelete: () => void }) {
  const { card, onDelete, columnId } = props;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    // Useful for more advanced multi-container DnD logic.
    data: { columnId },
  });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      className="rounded-lg bg-accent/10 p-3 ring-1 ring-accent/30"
      aria-roledescription="draggable card"
      {...attributes}
      {...listeners}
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
        <div className="cursor-grab text-[11px] font-semibold uppercase tracking-wide text-primary">Drag</div>
      </div>
    </article>
  );
}

