import React from "react";
import { Pencil, Trash2, ArrowUpRight, CornerDownLeft } from "lucide-react";
const colors = [
  "#20655d",
  "#b74e38",
  "#284363",
  "#d8a02e",
  "#82536b",
  "#457582",
  "#383c32",
  "#954934",
];
function Cover({ book: b }) {
  const n = b.id % 8;
  return (
    <div
      className={"cover c" + n}
      style={{ backgroundColor: colors[n] }}
      aria-hidden="true"
    >
      <b>{b.title}</b>
      <i />
      <small>{b.author}</small>
    </div>
  );
}
export default function BookList({ books, edit, change, busy }) {
  const [pending, setPending] = React.useState(null);
  const prompt = React.useRef(null);
  React.useEffect(() => {
    if (pending) prompt.current.showModal();
  }, [pending]);
  return (
    <main>
      <dialog
        ref={prompt}
        aria-labelledby="delete-title"
        onClose={() => setPending(null)}
      >
        <h2 id="delete-title">Delete book?</h2>
        <p style={{ marginTop: 12, overflowWrap: "anywhere" }}>
          Remove “{pending?.title}” from the library? This cannot be undone.
        </p>
        <footer>
          <button autoFocus onClick={() => prompt.current.close()}>
            Cancel
          </button>
          <button
            style={{ background: "#a03a26" }}
            disabled={busy}
            onClick={() => {
              prompt.current.close();
              change("DELETE", pending.id);
            }}
          >
            Delete book
          </button>
        </footer>
      </dialog>
      {books.map((b) => (
        <article key={b.id}>
          <div className="info">
            <Cover book={b} />
            <div>
              <span className={b.isAvailable ? "" : "issued"}>
                {b.isAvailable ? "Available" : "Issued"}
              </span>
              <h3>{b.title}</h3>
              <p>{b.author}</p>
              <small>
                {b.genre} · {b.publishedYear}
              </small>
            </div>
          </div>
          <footer>
            <button
              disabled={busy}
              onClick={() =>
                change("PATCH", b.id, { isAvailable: !b.isAvailable })
              }
            >
              {b.isAvailable ? (
                <>
                  <ArrowUpRight />
                  Issue
                </>
              ) : (
                <>
                  <CornerDownLeft />
                  Return
                </>
              )}
            </button>
            <button
              className="icon"
              disabled={busy}
              aria-label={"Edit " + b.title}
              onClick={() => edit(b)}
            >
              <Pencil />
            </button>
            <button
              className="icon"
              disabled={busy}
              aria-label={"Delete " + b.title}
              onClick={() => setPending(b)}
            >
              <Trash2 />
            </button>
          </footer>
        </article>
      ))}
    </main>
  );
}
