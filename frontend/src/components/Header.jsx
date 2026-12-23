import React from "react";
import { BookOpen, Plus, Library, BookCheck, BookUp } from "lucide-react";
export default function Header({ books, add, status, setStatus }) {
  const available = books.filter((b) => b.isAvailable).length;
  return (
    <>
      <header>
        <nav>
          <BookOpen size={32} />
          Shelfmark<small>Al Ghazali University</small>
          <button onClick={add}>
            <Plus /> Add book
          </button>
        </nav>
      </header>
      <section>
        <div>
          <strong>LIBRARY BOOK MANAGER</strong>
          <h1>Book collection</h1>
          <aside>
            {[Library, BookCheck, BookUp].map((Icon, i) => (
              <button
                key={i}
                aria-pressed={status === i}
                onClick={() => setStatus(i)}
              >
                <Icon />
                {[books.length, available, books.length - available][i]}{" "}
                {["All books", "Available", "Issued"][i]}
              </button>
            ))}
          </aside>
        </div>
        <svg viewBox="0 0 330 155" aria-hidden="true">
          <circle cx="197" cy="82" r="71" fill="#f8d18c" />
          <ellipse cx="169" cy="146" rx="151" ry="6" fill="#dedbc9" />
          <g stroke="#20443b" strokeWidth="2.5">
            {["#275747", "#df855a", "#f4bb58", "#75a39a"].map((c, i) => (
              <g
                key={c}
                transform={
                  "translate(" +
                  (34 + [0, -12, 12, -4][i]) +
                  " " +
                  (117 - i * 30) +
                  ") rotate(" +
                  (i === 3 ? -6 : 0) +
                  " 175 30)"
                }
              >
                <rect width="178" height="29" rx="7" fill={c} />
                <path d="M10 5h168v19H10Q1 14 10 5Z" fill="#fff3d8" />
                <path d="M24 12h144M48 17h92" opacity=".3" strokeWidth="1" />
                <path
                  d="M40 12v31l8-7 8 7V12Z"
                  fill={i % 2 ? "#cc583b" : "#234939"}
                />
              </g>
            ))}
            <path
              d="M266 105Q252 55 282 19M265 96L233 55M265 87L302 60"
              fill="none"
            />
            <path
              fill="#497a54"
              d="M264 66Q246 28 291 10Q296 43 264 66M254 82Q216 81 219 40Q251 49 254 82M271 82Q276 42 320 46Q313 80 271 82"
            />
            <path d="M232 99H298L289 142Q264 150 241 142Z" fill="#ce6949" />
            <rect x="228" y="93" width="74" height="12" rx="4" fill="#ef986b" />
          </g>
        </svg>
      </section>
    </>
  );
}
