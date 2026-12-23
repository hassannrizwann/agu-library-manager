import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Search, ListFilter } from "lucide-react";
import Header from "./components/Header";
import BookList from "./components/BookList";
import BookForm from "./components/BookForm";
import "@fontsource-variable/inter";
import "@fontsource/dm-serif-display";
import "./style.css";
async function api(method, id, data) {
  const base = import.meta.env.VITE_API_URL;
  if (!base) throw Error("Missing VITE_API_URL");
  const res = await fetch(
    base.replace(/\/$/, "") + "/api/books" + (id ? "/" + id : ""),
    {
      method,
      headers: data ? { "Content-Type": "application/json" } : {},
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(90000),
    },
  );
  const json = await res.json();
  if (!res.ok) throw Error(json.message);
  return json;
}
function App() {
  const [books, set] = useState([]),
    [loading, load] = useState(true),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [book, edit] = useState(null),
    [q, search] = useState(""),
    [genre, filter] = useState(""),
    [status, select] = useState(0),
    [sort, order] = useState("Newest");
  const reset = () => {
    search("");
    filter("");
    select(0);
  };
  async function refresh() {
    load(true);
    fail("");
    try {
      set(await api("GET"));
    } catch {
      fail(
        "Could not load your library. Check the API connection and try again.",
      );
    } finally {
      load(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function change(method, id, data) {
    wait(true);
    fail("");
    try {
      const result = await api(method, id, data);
      set((old) =>
        !id
          ? [result, ...old]
          : method === "DELETE"
            ? old.filter((b) => b.id !== id)
            : old.map((b) => (b.id === id ? result : b)),
      );
      if (book || method === "DELETE") reset();
      edit(null);
    } catch {
      fail("Changes could not be saved. Please try again.");
    } finally {
      wait(false);
    }
  }
  const genres = [...new Set(books.map((b) => b.genre))].sort();
  const shown = books.filter(
    (b) =>
      (!status || b.isAvailable === (status === 1)) &&
      (!genre || genre === b.genre) &&
      (b.title + " " + b.author).toLowerCase().includes(q.trim().toLowerCase()),
  );
  if (sort === "Title A–Z")
    shown.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "Year") shown.sort((a, b) => b.publishedYear - a.publishedYear);
  return (
    <>
      <Header
        {...{ books, status, setStatus: select }}
        add={() => {
          if (!loading) {
            fail("");
            edit({});
          }
        }}
      />
      <div className="tools">
        <label>
          <Search />
          <input
            type="search"
            aria-label="Search"
            placeholder="Search by title or author…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          <ListFilter />
          <select
            aria-label="Genre"
            value={genre}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            {["Newest", "Title A–Z", "Year"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : error && !book ? (
        <p role="alert">
          {error}
          <button onClick={refresh}>Reload</button>
        </p>
      ) : !shown.length ? (
        <center>
          No books found. <button onClick={reset}>Clear filters</button>
        </center>
      ) : null}
      <BookList books={shown} {...{ change, edit, busy }} />
      {book && (
        <BookForm
          {...{ book, busy, error, genres }}
          close={() => {
            edit(null);
            fail("");
          }}
          save={(data) => change(book.id ? "PUT" : "POST", book.id, data)}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
