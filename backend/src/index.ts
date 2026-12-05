import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./auth";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/api/salud", (_req, res) => {
  res.json({ estado: "ok" });
});

app.use("/api/auth", authRouter);

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});