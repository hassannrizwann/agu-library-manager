import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { day } from "../catalog";
export default function BookForm({
  book,
  close,
  save,
  busy,
  error,
  genres,
  borrower,
}) {
  const [available, setAvailable] = useState(book.isAvailable ?? true);
  const dialog = useRef(null),
    [warning, warn] = useState("");
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    for (const field of ["title", "author", "genre"])
      if (!d[field].trim()) return warn("Enter a " + field + ".");
    const year = Number(d.publishedYear),
      max = new Date().getFullYear();
    if (!/^\d+$/.test(d.publishedYear) || year < 1 || year > max)
      return warn("Enter a whole year between 1 and " + max + ".");
    warn("");
    const { borrower: localName, dueDate, ...details } = d;
    if (!available && (!dueDate || !/^\d{4}-\d\d-\d\d$/.test(dueDate)))
      return warn("Enter a valid due date.");
    save(
      {
        ...details,
        publishedYear: year,
        isAvailable: available,
        dueDate: available ? null : dueDate,
      },
      localName?.trim() || "",
    );
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      aria-label="Book details"
    >
      <form onSubmit={submit} noValidate>
        <button
          type="button"
          className="icon"
          aria-label="Close"
          disabled={busy}
          onClick={close}
        >
          <X />
        </button>
        <h2>{book.id ? "Edit" : "Add"} book</h2>
        {Object.entries({
          title: "Title",
          author: "Author",
          genre: "Genre",
          publishedYear: "Published year",
        }).map(([name, label]) => (
          <label key={name}>
            {label}
            <input
              name={name}
              defaultValue={book[name]}
              list={name === "genre" ? "genres" : undefined}
              required
            />
          </label>
        ))}
        <datalist id="genres">
          {genres.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </datalist>
        <label>
          <input
            name="isAvailable"
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
          />{" "}
          Available
        </label>
        {!available && (
          <>
            <label>
              Borrower name
              <input
                name="borrower"
                autoComplete="off"
                maxLength={100}
                defaultValue={borrower}
                placeholder="Optional"
              />
            </label>
            <small>
              Saved only in this browser. Use a nickname on shared devices.
            </small>
            <label>
              Due date
              <input
                type="date"
                name="dueDate"
                min="1000-01-01"
                max="9999-12-31"
                defaultValue={book.dueDate || day(14)}
              />
            </label>
          </>
        )}
        {(warning || error) && <p role="alert">{warning || error}</p>}
        <button disabled={busy}>
          {busy ? "Saving…" : book.id ? "Save changes" : "Add book"}
        </button>
      </form>
    </dialog>
  );
}
