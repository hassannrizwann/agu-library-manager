import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import express from "express";
import { PGlite } from "@electric-sql/pglite";
import books from "./src/routes/books.js";
import { late, csv } from "../frontend/src/catalog.js";

test("loan, due date edits, validation and return", async (t) => {
  const app = express();
  const db = new PGlite();
  app.locals.db = db;
  await db.exec(
    await readFile(new URL("./sql/schema.sql", import.meta.url), "utf8"),
  );
  app.use(express.json(), books);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    server.close();
    await db.close();
  });
  async function call(method, path, body, code = 200) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + path,
      {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    assert.equal(res.status, code);
    return res.json();
  }
  const data = {
    title: "=1+1",
    author: 'A, "B"',
    genre: "QA",
    publishedYear: 2020,
  };
  const { id } = await call("POST", "/", data, 201);
  const path = "/" + id;
  const loan = await call("PATCH", path, { isAvailable: false });
  assert.ok(loan.loanId && loan.dueDate);
  await call("PATCH", path, { isAvailable: false, dueDate: "2026-02-30" }, 400);
  await call("PATCH", path, { borrower: "Example" }, 400);
  const updated = await call("PUT", path, {
    ...data,
    isAvailable: false,
    dueDate: "2026-01-01",
  });
  assert.equal(updated.loanId, loan.loanId);
  assert.equal(late(updated, "2026-01-01"), false);
  assert.equal(late(updated, "2026-01-02"), true);
  const output = csv([updated]);
  assert.ok(output.includes("'=1+1") && output.includes('A, ""B""'));
  const back = await call("PATCH", path, { isAvailable: true });
  assert.equal(back.dueDate, null);
  assert.equal(back.loanId, null);
  const again = await call("PATCH", path, { isAvailable: false });
  assert.notEqual(again.loanId, loan.loanId);
  await call("DELETE", path);
  await call("GET", path, undefined, 404);
});
