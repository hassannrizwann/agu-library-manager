import { Router } from "express";
const router = Router();
const columns = {
  title: "title",
  author: "author",
  genre: "genre",
  publishedYear: "published_year",
  isAvailable: "is_available",
  dueDate: "due_date",
};
const fields =
  `id,title,author,genre,published_year AS "publishedYear",is_available AS "isAvailable",
   to_char(due_date,'YYYY-MM-DD') AS "dueDate", loan_id AS "loanId",created_at`;
function invalid(body, partial) {
  if (!body || Array.isArray(body) || !Object.keys(body).length)
    return "Provide book fields";
  if (Object.keys(body).some((k) => !Object.hasOwn(columns, k)))
    return "Unknown book field";
  for (const k of ["title", "author", "genre"]) {
    if (partial && !(k in body)) continue;
    if (
      typeof body[k] !== "string" ||
      !body[k].trim() ||
      body[k].includes("\u0000")
    )
      return k + " must be non-empty text";
    body[k] = body[k].trim();
  }
  const y = body.publishedYear,
    max = new Date().getFullYear();
  if (
    (!partial || "publishedYear" in body) &&
    (!Number.isInteger(y) || y < 1 || y > max)
  )
    return "Enter a publication year between 1 and " + max;
  if ("isAvailable" in body && typeof body.isAvailable !== "boolean")
    return "isAvailable must be boolean";
  const due = body.dueDate;
  if (due != null) {
    if (typeof due !== "string" || !/^[1-9]\d{3}-\d\d-\d\d$/.test(due) ||
        !Number.isFinite(Date.parse(due)) || new Date(due).toISOString().slice(0,10) !== due)
      return "Enter a valid due date in YYYY-MM-DD format";
    if (body.isAvailable !== false) return "Set isAvailable to false for a loan";
  }
}
router.param("id", (req, res, next, id) =>
  /^[1-9]\d*$/.test(id) && Number(id) <= 2147483647
    ? next()
    : res.status(400).json({ message: "Invalid book ID" }),
);
async function run(req, res, next, sql, args = [], list = false) {
  try {
    const { rows } = await req.app.locals.db.query(sql, args);
    if (list) return res.json(rows);
    if (!rows.length)
      return res.status(404).json({ message: "Book not found" });
    res.status(req.method === "POST" ? 201 : 200).json(rows[0]);
  } catch (error) {
    next(error);
  }
}
router.get("/", (req, res, next) => {
  const { genre = "", search = "" } = req.query;
  if (
    [genre, search].some((x) => typeof x !== "string" || x.includes("\u0000"))
  )
    return res.status(400).json({ message: "Invalid filters" });
  return run(
    req,
    res,
    next,
    `SELECT ${fields} FROM books WHERE ($1='' OR lower(genre)=lower($1)) AND strpos(lower(title||' '||author),lower($2))>0 ORDER BY id DESC`,
    [genre.trim(), search.trim()],
    true,
  );
});
router.get("/:id", (req, res, next) =>
  run(req, res, next, "SELECT " + fields + " FROM books WHERE id=$1", [
    req.params.id,
  ]),
);
router.delete("/:id", (req, res, next) =>
  run(req, res, next, "DELETE FROM books WHERE id=$1 RETURNING id", [
    req.params.id,
  ]),
);
function save(req, res, next) {
  const message = invalid(req.body, req.method === "PATCH");
  if (message) return res.status(400).json({ message });
  if (req.method === "PUT") req.body.isAvailable ??= true;
  const available = req.body.isAvailable;
  if (available === true) req.body.dueDate = null;
  const names = Object.keys(req.body).map((k) => columns[k]),
    args = Object.values(req.body),
    params = names.map((_, i) => "$" + (i + 1));
  if (available !== undefined) {
    names.push("loan_id");
    params.push(available ? "NULL" : req.method === "POST"
      ? "gen_random_uuid()" : "coalesce(loan_id,gen_random_uuid())");
    if (!available && !("dueDate" in req.body)) {
      names.push("due_date");
      params.push(req.method === "POST" ? "CURRENT_DATE + 14" :
        "coalesce(due_date, CURRENT_DATE + 14)");
    }
  }
  const sql =
    req.method === "POST"
      ? `INSERT INTO books (${names}) VALUES (${params})`
      : `UPDATE books SET ${names.map((n, i) => n + "=" + params[i])} WHERE id=$${args.push(req.params.id)}`;
  return run(req, res, next, sql + " RETURNING " + fields, args);
}
router.post("/", save);
router.put("/:id", save);
router.patch("/:id", save);
export default router;
