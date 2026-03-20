export type Card = {
  id: string;
  title: string;
  details: string;
};

export type Column = {
  id: string;
  name: string;
  cardIds: string[];
};

export type BoardState = {
  columns: Column[];
  cards: Record<string, Card>;
};

export const COLUMN_IDS = [
  "backlog",
  "in_progress",
  "review",
  "testing",
  "done",
] as const;

export type ColumnId = (typeof COLUMN_IDS)[number];

export function getInitialBoard(): BoardState {
  const cards: Record<string, Card> = {
    card_1: { id: "card_1", title: "Write spec", details: "Draft requirements and acceptance criteria." },
    card_2: { id: "card_2", title: "Create mockups", details: "Sketch the board UI + interactions." },
    card_3: { id: "card_3", title: "Implement UI", details: "Build the Kanban layout and components." },
    card_4: { id: "card_4", title: "Code review", details: "Review PRs and fix feedback." },
    card_5: { id: "card_5", title: "Run tests", details: "Verify unit + E2E flows pass." },
    card_6: { id: "card_6", title: "Deploy demo", details: "Ship the MVP to a local/preview environment." },
  };

  const columns: Column[] = [
    { id: "backlog", name: "Backlog", cardIds: ["card_1", "card_2"] },
    { id: "in_progress", name: "In Progress", cardIds: ["card_3"] },
    { id: "review", name: "Review", cardIds: ["card_4"] },
    { id: "testing", name: "Testing", cardIds: ["card_5"] },
    { id: "done", name: "Done", cardIds: ["card_6"] },
  ];

  return { columns, cards };
}

export function getColumnIdByCardId(state: BoardState, cardId: string): string | null {
  for (const col of state.columns) {
    if (col.cardIds.includes(cardId)) return col.id;
  }
  return null;
}

function cloneState(state: BoardState): BoardState {
  return {
    columns: state.columns.map((c) => ({ ...c, cardIds: [...c.cardIds] })),
    cards: { ...state.cards },
  };
}

export function renameColumn(state: BoardState, columnId: string, newName: string): BoardState {
  const trimmed = newName.trim();
  if (!trimmed) return state;
  const next = cloneState(state);
  const col = next.columns.find((c) => c.id === columnId);
  if (!col) return state;
  col.name = trimmed;
  return next;
}

export function addCard(params: {
  state: BoardState;
  columnId: string;
  cardId: string;
  title: string;
  details: string;
}): BoardState {
  const title = params.title.trim();
  const details = params.details.trim();
  if (!title) return params.state;
  const next = cloneState(params.state);
  const col = next.columns.find((c) => c.id === params.columnId);
  if (!col) return params.state;
  if (next.cards[params.cardId]) return params.state;

  next.cards[params.cardId] = {
    id: params.cardId,
    title,
    details,
  };
  col.cardIds.push(params.cardId);
  return next;
}

export function deleteCard(state: BoardState, cardId: string): BoardState {
  if (!state.cards[cardId]) return state;
  const next = cloneState(state);
  delete next.cards[cardId];
  for (const col of next.columns) {
    col.cardIds = col.cardIds.filter((id) => id !== cardId);
  }
  return next;
}

export function moveCard(params: {
  state: BoardState;
  cardId: string;
  toColumnId: string;
  toIndex: number;
}): BoardState {
  const { state, cardId, toColumnId, toIndex } = params;
  const fromColumnId = getColumnIdByCardId(state, cardId);
  if (!fromColumnId) return state;
  if (!state.columns.some((c) => c.id === toColumnId)) return state;

  const next = cloneState(state);
  const fromCol = next.columns.find((c) => c.id === fromColumnId)!;
  const toCol = next.columns.find((c) => c.id === toColumnId)!;

  // Remove card from its current column.
  fromCol.cardIds = fromCol.cardIds.filter((id) => id !== cardId);

  const dest = toCol.cardIds.filter((id) => id !== cardId);
  const insertIndex = Math.max(0, Math.min(toIndex, dest.length));
  dest.splice(insertIndex, 0, cardId);
  toCol.cardIds = dest;

  return next;
}

