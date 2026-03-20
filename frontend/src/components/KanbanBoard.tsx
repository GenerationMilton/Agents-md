"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type DragCancelEvent,
} from "@dnd-kit/core";
import type { BoardState } from "../lib/kanban";
import { getInitialBoard, getColumnIdByCardId, moveCard } from "../lib/kanban";
import type { Card } from "../lib/kanban";
import Column from "./Column";
import StaticColumn from "./StaticColumn";

function getOverAsColumnId(overId: string | number): string | null {
  if (typeof overId !== "string") return null;
  if (!overId.startsWith("column:")) return null;
  return overId.slice("column:".length);
}

export default function KanbanBoard() {
  const [board, setBoard] = useState<BoardState>(() => getInitialBoard());
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Used by Playwright to wait for DnD listeners to be active.
    // Also avoids SSR hydration mismatch by rendering a static board until mount.
    const frameId = requestAnimationFrame(() => {
      setMounted(true);
      (window as unknown as { __KANBAN_DND_READY__?: boolean }).__KANBAN_DND_READY__ = true;
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 2 } }));

  const activeCard: Card | null = useMemo(() => {
    if (!activeCardId) return null;
    return board.cards[activeCardId] ?? null;
  }, [activeCardId, board.cards]);

  const handleDragStart = (event: DragStartEvent) => {
    const id = event.active.id;
    setActiveCardId(typeof id === "string" ? id : String(id));
  };

  const handleDragCancel = (_event: DragCancelEvent) => {
    void _event;
    setActiveCardId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over) return;

    const activeId = typeof active.id === "string" ? active.id : String(active.id);
    const overId = typeof over.id === "string" ? over.id : String(over.id);
    if (activeId === overId) return;

    setBoard((prev) => {
      const fromColumnId = getColumnIdByCardId(prev, activeId);
      if (!fromColumnId) return prev;

      const toColumnIdFromOver = getOverAsColumnId(overId);
      if (toColumnIdFromOver) {
        const toCol = prev.columns.find((c) => c.id === toColumnIdFromOver);
        if (!toCol) return prev;
        return moveCard({ state: prev, cardId: activeId, toColumnId: toCol.id, toIndex: toCol.cardIds.length });
      }

      const toColumnId = getColumnIdByCardId(prev, overId);
      if (!toColumnId) return prev;

      const toCol = prev.columns.find((c) => c.id === toColumnId);
      if (!toCol) return prev;

      const destWithoutActive = toCol.cardIds.filter((id) => id !== activeId);
      const overIndex = destWithoutActive.indexOf(overId);
      if (overIndex < 0) return prev;

      return moveCard({ state: prev, cardId: activeId, toColumnId: toCol.id, toIndex: overIndex });
    });
  };

  const boardContent = (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      {board.columns.map((col) => {
        if (mounted) {
          return <Column key={col.id} columnId={col.id} board={board} setBoard={setBoard} />;
        }
        return <StaticColumn key={col.id} columnId={col.id} board={board} setBoard={setBoard} />;
      })}
    </div>
  );

  return (
    <div
      data-testid="kanban-board"
      className="min-h-screen bg-gradient-to-b from-accent/20 via-white to-secondary/15 px-4 py-8 md:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-navy">
          Kanban Board
          <span className="ml-3 inline-block h-2 w-24 rounded-full bg-accent align-middle" />
        </h1>
        <div className="mb-8 h-px w-24 bg-secondary/40" />

        {mounted ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
          >
            {boardContent}

            <DragOverlay>
              {activeCard ? (
                <div className="w-[320px] rounded-lg bg-white p-3 shadow-sm ring-1 ring-accent/50">
                  <div className="text-sm font-semibold text-navy">{activeCard.title}</div>
                  <div className="mt-1 text-xs text-muted">{activeCard.details}</div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        ) : (
          boardContent
        )}
      </div>
    </div>
  );
}

