import { deleteCard, getInitialBoard, getColumnIdByCardId, moveCard, renameColumn, addCard } from "./kanban";

describe("kanban pure update functions", () => {
  test("addCard adds card to the target column", () => {
    const state = getInitialBoard();
    const next = addCard({
      state,
      columnId: "backlog",
      cardId: "test_card_1",
      title: "New task",
      details: "Some details",
    });

    expect(next.cards.test_card_1).toEqual({
      id: "test_card_1",
      title: "New task",
      details: "Some details",
    });
    expect(next.columns.find((c) => c.id === "backlog")!.cardIds).toEqual(["card_1", "card_2", "test_card_1"]);
    // Original unchanged
    expect(state.columns.find((c) => c.id === "backlog")!.cardIds).toEqual(["card_1", "card_2"]);
  });

  test("deleteCard removes card from cards map and from its column", () => {
    const state = getInitialBoard();
    const next = deleteCard(state, "card_2");

    expect(next.cards.card_2).toBeUndefined();
    expect(next.columns.find((c) => c.id === "backlog")!.cardIds).toEqual(["card_1"]);
    // Other columns unchanged (spot-check)
    expect(getColumnIdByCardId(next, "card_3")).toBe("in_progress");
  });

  test("renameColumn updates column name (and trims input)", () => {
    const state = getInitialBoard();
    const next = renameColumn(state, "testing", "  Ship  ");

    expect(next.columns.find((c) => c.id === "testing")!.name).toBe("Ship");
    // Original unchanged
    expect(state.columns.find((c) => c.id === "testing")!.name).toBe("Testing");
  });

  test("moveCard moves a card across columns at a given index", () => {
    const state = getInitialBoard();
    const next = moveCard({
      state,
      cardId: "card_1",
      toColumnId: "done",
      toIndex: 0,
    });

    expect(getColumnIdByCardId(next, "card_1")).toBe("done");
    const done = next.columns.find((c) => c.id === "done")!;
    expect(done.cardIds[0]).toBe("card_1");
    expect(next.columns.find((c) => c.id === "backlog")!.cardIds).toEqual(["card_2"]);
  });

  test("moveCard reorders within the same column", () => {
    const state = getInitialBoard();
    // Backlog starts: [card_1, card_2]. Move card_2 to index 0 => [card_2, card_1]
    const next = moveCard({
      state,
      cardId: "card_2",
      toColumnId: "backlog",
      toIndex: 0,
    });

    expect(next.columns.find((c) => c.id === "backlog")!.cardIds).toEqual(["card_2", "card_1"]);
  });
});

