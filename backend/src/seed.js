import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import Product from "./models/Product.js";
await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shopsphere");
const products = [
  { name: "Wireless Headphones", category: "Electronics", price: 4999, stock: 20, description: "Comfortable over-ear headphones with clear sound.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800" },
  { name: "Smart Watch", category: "Electronics", price: 7999, stock: 15, description: "Everyday smartwatch with activity tracking.", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800" },
  { name: "Backpack", category: "Accessories", price: 3499, stock: 30, description: "Durable backpack for work, study and travel.", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800" },
  { name: "Running Shoes", category: "Fashion", price: 6499, stock: 12, description: "Lightweight shoes for daily training.", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800" }
];
await Product.deleteMany({});
await Product.insertMany(products);
console.log("Seeded sample products");
await mongoose.disconnect();