import { Router } from "express";
import Product from "../models/Product.js";
const router = Router();
router.get("/", async (_req, res, next) => {
  try { res.json(await Product.find().sort({ createdAt: -1 })); } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (e) { next(e); }
});
export default router;