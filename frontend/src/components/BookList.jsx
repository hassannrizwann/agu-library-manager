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
  return (
    <main>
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
              onClick={() =>
                confirm("Delete “" + b.title + "” from the library?") &&
                change("DELETE", b.id)
              }
            >
              <Trash2 />
            </button>
          </footer>
        </article>
      ))}
    </main>
  );
}
