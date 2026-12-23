export function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function late(book, today = day()) {
  return !book.isAvailable && Boolean(book.dueDate) && book.dueDate < today;
}
export function csv(books) {
  const rows = [
    ["ID", "Title", "Author", "Genre", "Published year", "Status", "Due date"],
    ...books.map((b) => [
      b.id,
      b.title,
      b.author,
      b.genre,
      b.publishedYear,
      b.isAvailable ? "Available" : late(b) ? "Overdue" : "Issued",
      b.dueDate || "",
    ]),
  ];
  return rows
    .map((row) =>
      row
        .map((value) => {
          const s = String(value).replaceAll('"', '""');
          return '"' + (/^\s*[=+@-]/.test(s) ? "'" : "") + s + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
export function download(books) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", csv(books)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "Shelfmark-" + day() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
