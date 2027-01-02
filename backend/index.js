import express from "express";
import cors from "cors";
import "dotenv/config";
import sequelize from "./config/database.js";
import "./models/User.js";
import authRoutes from "./routes/auth.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/", (_req, res) => {
    res.json({ message: "AI Job Finder API is running" });
});

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

try {
    await sequelize.authenticate();
    console.log("PostgreSQL connected successfully!");
    await sequelize.sync();
    console.log("Database tables are ready!");
} catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
}

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
