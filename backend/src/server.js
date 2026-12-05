import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "shopsphere-api" }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const port = process.env.PORT || 5000;
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shopsphere");
console.log("MongoDB connected");
app.listen(port, () => console.log(`ShopSphere API running on port ${port}`));