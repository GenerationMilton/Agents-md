"use client";

export default function RenameColumn(props: {
  columnId: string;
  initialName: string;
  onRename: (nextName: string) => void;
}) {
  return (
    <div className="w-full">
      <label className="sr-only" htmlFor={`rename-column-${props.columnId}`}>
        Rename column
      </label>
      <input
        id={`rename-column-${props.columnId}`}
        data-testid={`column-rename-${props.columnId}`}
        value={props.initialName}
        onChange={(e) => props.onRename(e.target.value)}
        className="w-full rounded-md bg-accent/15 px-2 py-1 text-left text-sm font-bold text-navy outline-none ring-1 ring-black/5 focus:ring-primary/35"
        aria-label={`Rename column ${props.initialName}`}
      />
    </div>
  );
}

