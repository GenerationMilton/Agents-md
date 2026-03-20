"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { type Dispatch, type SetStateAction, useMemo } from "react";
import type { BoardState, Column as ColumnT } from "../lib/kanban";
import { addCard, renameColumn, deleteCard } from "../lib/kanban";
import type { Card } from "../lib/kanban";
import CardItem from "./CardItem";
import AddCardForm from "./AddCardForm";
import RenameColumn from "./RenameColumn";

export default function Column(props: {
  columnId: string;
  board: BoardState;
  setBoard: Dispatch<SetStateAction<BoardState>>;
}) {
  const column: ColumnT | undefined = useMemo(() => {
    return props.board.columns.find((c) => c.id === props.columnId);
  }, [props.board.columns, props.columnId]);

  const { setNodeRef, isOver } = useDroppable({
    id: `column:${props.columnId}`,
  });

  if (!column) return null;

  return (
    <section
      ref={setNodeRef}
      data-testid={`column-${column.id}`}
      className={`w-full rounded-xl bg-white p-4 shadow-sm ring-1 md:w-1/5 ${
        isOver ? "ring-accent/70 bg-accent/5" : "ring-accent/20"
      }`}
      aria-label={`Column ${column.name}`}
    >
      <div className="flex items-start justify-between gap-2">
        <RenameColumn
          columnId={column.id}
          initialName={column.name}
          onRename={(nextName) => props.setBoard((prev) => renameColumn(prev, column.id, nextName))}
        />
      </div>

      <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
        <div className="mt-4 flex flex-col gap-3">
          {column.cardIds.map((cardId) => {
            const card: Card | undefined = props.board.cards[cardId];
            if (!card) return null;
            return (
              <CardItem
                key={card.id}
                card={card}
                columnId={column.id}
                onDelete={() => props.setBoard((prev) => deleteCard(prev, card.id))}
              />
            );
          })}

          <AddCardForm
            columnId={column.id}
            onAdd={(title, details) => {
              const cardId = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `card_${Date.now()}`;
              props.setBoard((prev) => addCard({ state: prev, columnId: column.id, cardId, title, details }));
            }}
          />
        </div>
      </SortableContext>
    </section>
  );
}

