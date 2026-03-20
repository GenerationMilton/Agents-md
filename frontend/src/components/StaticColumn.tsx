"use client";

import type { Dispatch, SetStateAction } from "react";
import type { BoardState, Column as ColumnT } from "../lib/kanban";
import { addCard, renameColumn, deleteCard } from "../lib/kanban";
import type { Card } from "../lib/kanban";
import StaticCardItem from "./StaticCardItem";
import AddCardForm from "./AddCardForm";
import RenameColumn from "./RenameColumn";

export default function StaticColumn(props: {
  columnId: string;
  board: BoardState;
  setBoard: Dispatch<SetStateAction<BoardState>>;
}) {
  const column: ColumnT | undefined = props.board.columns.find((c) => c.id === props.columnId);
  if (!column) return null;

  return (
    <section
      data-testid={`column-${column.id}`}
      className="w-full rounded-xl bg-white p-4 shadow-sm ring-1 ring-accent/20 md:w-1/5"
      aria-label={`Column ${column.name}`}
    >
      <div className="flex items-start justify-between gap-2">
        <RenameColumn
          columnId={column.id}
          initialName={column.name}
          onRename={(nextName) => props.setBoard((prev) => renameColumn(prev, column.id, nextName))}
        />
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {column.cardIds.map((cardId) => {
          const card: Card | undefined = props.board.cards[cardId];
          if (!card) return null;
          return <StaticCardItem key={card.id} card={card} onDelete={() => props.setBoard((prev) => deleteCard(prev, card.id))} />;
        })}

        <AddCardForm
          columnId={column.id}
          onAdd={(title, details) => {
            const cardId = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `card_${Date.now()}`;
            props.setBoard((prev) => addCard({ state: prev, columnId: column.id, cardId, title, details }));
          }}
        />
      </div>
    </section>
  );
}

