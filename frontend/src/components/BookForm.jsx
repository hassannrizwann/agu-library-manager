import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
export default function BookForm({ book, close, save, busy, error, genres }) {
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
    save({ ...d, publishedYear: year, isAvailable: !!d.isAvailable });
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
            defaultChecked={book.isAvailable ?? true}
          />{" "}
          Available
        </label>
        {(warning || error) && <p role="alert">{warning || error}</p>}
        <button disabled={busy}>
          {busy ? "Saving…" : book.id ? "Save changes" : "Add book"}
        </button>
      </form>
    </dialog>
  );
}
