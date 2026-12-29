import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDatabase } from "./config/database.js";
import { customerRoutes } from "./routes/customerRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());
const databaseEnabled = await connectDatabase();
app.use("/api/customers", customerRoutes(databaseEnabled));
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", database: databaseEnabled ? "mongodb" : "demo" }),
);
const port = process.env.PORT || 5010;
const server = app.listen(port, () =>
  console.log(`API running at http://localhost:${port}`),
);
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Close the other server or set a different PORT in .env.`,
    );
    process.exit(1);
  }
  console.error("Could not start the API:", error.message);
  process.exit(1);
});
