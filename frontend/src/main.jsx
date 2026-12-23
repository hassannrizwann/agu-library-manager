import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  ListFilter,
  Sun,
  Moon,
  Star,
  Download,
  CalendarClock,
} from "lucide-react";
import { day, late, download } from "./catalog";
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
function useLocal(key, fallback) {
  const [value, update] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Session-only if storage is blocked */
    }
  }, [value, key]);
  return [value, update];
}
function App() {
  const [dark, theme] = useLocal("shelfmark.dark", false);
  const [stars, setStars] = useLocal("shelfmark.favorites", []);
  const [names, setNames] = useLocal("shelfmark.borrowers", {});
  const [favorites, onlyStars] = useState(false);
  const [today, setToday] = useState(day);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    const timer = setInterval(() => setToday(day()), 30000);
    return () => clearInterval(timer);
  }, []);
  function star(id) {
    setStars((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  }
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
    onlyStars(false);
  };
  async function refresh() {
    load(true);
    fail("");
    try {
      const all = await api("GET");
      set(all);
      setNames((old) =>
        Object.fromEntries(
          all
            .filter((b) => b.loanId && old[b.loanId])
            .map((b) => [b.loanId, old[b.loanId]]),
        ),
      );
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
  async function change(method, id, data, borrower) {
    wait(true);
    fail("");
    try {
      const result = await api(method, id, data);
      const prev = books.find((b) => b.id === id);
      if (prev?.loanId || borrower !== undefined)
        setNames((old) => {
          const next = { ...old };
          if (prev?.loanId && prev.loanId !== result.loanId)
            delete next[prev.loanId];
          if (result.loanId && borrower !== undefined) {
            if (borrower) next[result.loanId] = borrower;
            else delete next[result.loanId];
          }
          return next;
        });
      if (method === "DELETE") setStars((old) => old.filter((x) => x !== id));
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
      (!favorites || stars.includes(b.id)) &&
      (status === 3
        ? late(b, today)
        : !status || b.isAvailable === (status === 1)) &&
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
      <div className="actions">
        <button aria-pressed={favorites} onClick={() => onlyStars(!favorites)}>
          <Star />
          Favorites ({books.filter((b) => stars.includes(b.id)).length})
        </button>
        <button
          aria-pressed={status === 3}
          onClick={() => select(status === 3 ? 0 : 3)}
        >
          <CalendarClock />
          Overdue ({books.filter((b) => late(b, today)).length})
        </button>
        <button
          disabled={!shown.length}
          onClick={() => download(shown)}
          title="Download the current results"
        >
          <Download />
          Export CSV ({shown.length})
        </button>
        <button
          aria-label={dark ? "Light mode" : "Dark mode"}
          title={dark ? "Light mode" : "Dark mode"}
          onClick={() => theme(!dark)}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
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
      <BookList
        books={shown}
        {...{ change, edit, busy, stars, star, names, today }}
      />
      {book && (
        <BookForm
          {...{ book, busy, error, genres }}
          close={() => {
            edit(null);
            fail("");
          }}
          borrower={names[book.loanId] || ""}
          save={(data, name) =>
            change(book.id ? "PUT" : "POST", book.id, data, name)
          }
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
