"use client";

import { type FormEvent, useState } from "react";

export default function AddCardForm(props: {
  columnId: string;
  onAdd: (title: string, details: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    props.onAdd(title, details);
    setTitle("");
    setDetails("");
    setOpen(false);
  };

  return (
    <div className="mt-2">
      {open ? (
        <form onSubmit={submit} className="rounded-lg bg-accent/5 p-3 ring-1 ring-accent/20">
          <label className="mb-1 block text-xs font-semibold text-muted" htmlFor={`add-title-${props.columnId}`}>
            Title
          </label>
          <input
            id={`add-title-${props.columnId}`}
            data-testid={`add-card-title-${props.columnId}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-2 w-full rounded-md border border-black/10 bg-white px-2 py-1 text-sm outline-none focus:border-primary"
            placeholder="Card title"
          />

          <label className="mb-1 block text-xs font-semibold text-muted" htmlFor={`add-details-${props.columnId}`}>
            Details
          </label>
          <textarea
            id={`add-details-${props.columnId}`}
            data-testid={`add-card-details-${props.columnId}`}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="mb-3 w-full resize-none rounded-md border border-black/10 bg-white px-2 py-1 text-sm outline-none focus:border-primary"
            placeholder="What does this card do?"
            rows={3}
          />

          <div className="flex gap-2">
            <button
              type="submit"
              data-testid={`submit-add-card-${props.columnId}`}
              className="flex-1 rounded-md bg-secondary px-3 py-2 text-xs font-semibold text-white"
            >
              Add card
            </button>
            <button
              type="button"
              data-testid={`cancel-add-card-${props.columnId}`}
              className="rounded-md bg-white px-3 py-2 text-xs font-semibold text-navy ring-1 ring-accent/20"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          data-testid={`add-card-${props.columnId}`}
          onClick={() => setOpen(true)}
          className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-left text-xs font-semibold text-navy hover:border-accent hover:bg-accent/5"
        >
          + Add a card
        </button>
      )}
    </div>
  );
}

