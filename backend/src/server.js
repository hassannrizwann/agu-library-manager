import express from "express";
import cors from "cors";
import { connect } from "./db.js";
import books from "./routes/books.js";
const { PORT, CORS_ORIGIN } = process.env;
if (!Number(PORT) || !CORS_ORIGIN) throw Error("Set PORT and CORS_ORIGIN");
const app = express();
app.locals.db = await connect();
app.use(
  cors({
    origin: CORS_ORIGIN.split(",").map((x) => x.trim()),
    preflightContinue: true,
  }),
);
app.options(/.*/, (_, res) => res.json({ status: "ok" }));
app.use(express.json());
app.get("/health", (_, res) => res.json({ status: "ok" }));
app.use("/api/books", books);
app.use((_, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500)
    return res
      .status(err.status)
      .json({ message: "Invalid request. Check your JSON body." });
  console.error("Request failed", err.code);
  res
    .status(500)
    .json({ message: "Could not process the request. Please try again." });
});
app.listen(
  Number(PORT),
  process.argv.includes("--preview") ? "localhost" : "0.0.0.0",
  () => console.log("Library API listening on", PORT),
);
