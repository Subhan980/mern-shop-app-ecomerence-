import { Router } from "express";
import { protect } from "../middleware/auth.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
const router = Router();

router.post("/", protect, async (req, res, next) => {
  try {
    const cart = req.body.items;
    if (!Array.isArray(cart) || cart.length === 0) return res.status(400).json({ message: "Cart is empty" });
    const items = [];
    let total = 0;
    for (const entry of cart) {
      const quantity = Number(entry.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: "Invalid quantity" });
      const product = await Product.findById(entry.productId);
      if (!product || product.stock < quantity) return res.status(400).json({ message: `${product?.name || "Product"} is unavailable or out of stock` });
      items.push({ product: product._id, name: product.name, quantity, price: product.price });
      total += product.price * quantity;
    }
    for (const item of items) await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
    const order = await Order.create({ user: req.user.id, items, total });
    res.status(201).json(order);
  } catch (e) { next(e); }
});
router.get("/my", protect, async (req, res, next) => {
  try { res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 })); } catch (e) { next(e); }
});
export default router;