import React from "react";
import { useEffect, useMemo, useState } from "react";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const money = n => `Rs. ${Number(n).toLocaleString("en-PK")}`;

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("ss-user") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("ss-token") || "");
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const total = useMemo(() => cart.reduce((sum, x) => sum + x.price * x.quantity, 0), [cart]);

  async function loadProducts() {
    try {
      const r = await fetch(`${API}/products`);
      if (!r.ok) throw new Error("Could not load products");
      setProducts(await r.json());
    } catch (e) { setMessage(`${e.message}. Check that the backend and MongoDB are running.`); }
  }
  useEffect(() => { loadProducts(); }, []);

  function updateForm(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submitAuth(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const r = await fetch(`${API}/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || "Authentication failed");
      setToken(data.token); setUser(data.user);
      localStorage.setItem("ss-token", data.token); localStorage.setItem("ss-user", JSON.stringify(data.user));
      setForm({ name: "", email: "", password: "" }); setMessage(`Welcome, ${data.user.name}!`);
    } catch (e) { setMessage(e.message); } finally { setBusy(false); }
  }
  function addToCart(product) {
    setCart(old => {
      const found = old.find(x => x._id === product._id);
      if (found) return old.map(x => x._id === product._id ? { ...x, quantity: Math.min(x.quantity + 1, product.stock) } : x);
      return [...old, { ...product, quantity: 1 }];
    });
    setMessage(`${product.name} added to cart`);
  }
  function changeQty(id, amount) {
    setCart(old => old.map(x => x._id === id ? { ...x, quantity: Math.min(x.stock, Math.max(1, x.quantity + amount)) } : x));
  }
  async function checkout() {
    if (!token) { setMessage("Please log in before placing an order."); return; }
    setBusy(true);
    try {
      const r = await fetch(`${API}/orders`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ items: cart.map(x => ({ productId: x._id, quantity: x.quantity })) }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || "Checkout failed");
      setCart([]); setMessage(`Order placed successfully! Order ID: ${data._id}`);
      loadProducts();
    } catch (e) { setMessage(e.message); } finally { setBusy(false); }
  }
  function logout() {
    setToken(""); setUser(null); localStorage.removeItem("ss-token"); localStorage.removeItem("ss-user"); setMessage("You have logged out.");
  }

  return <div className="app">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">S</span> ShopSphere</a><nav><a href="#products">Products</a><a href="#cart">Cart ({cart.reduce((n,x)=>n+x.quantity,0)})</a></nav><div className="account">{user ? <><span>Hi, {user.name}</span><button className="small secondary" onClick={logout}>Logout</button></> : <a href="#account">Sign in</a>}</div></header>
    <main>
      <section className="hero"><div><p className="eyebrow">YOUR EVERYDAY MARKETPLACE</p><h1>Find what you<br/><span>love to use.</span></h1><p className="hero-copy">A simple, secure shopping experience powered by ShopSphere.</p><a className="cta" href="#products">Explore products <span>→</span></a></div><div className="hero-art"><div className="orb orb-one"></div><div className="orb orb-two"></div><div className="hero-card"><span>SHOP</span><strong>SMART.</strong><small>Live more.</small></div></div></section>
      {message && <div className="notice" role="status"><span>{message}</span><button onClick={()=>setMessage("")}>×</button></div>}
      <section id="products" className="section"><div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Popular products</h2></div><span className="muted">{products.length} items</span></div>
        {products.length ? <div className="products">{products.map(p=><article className="product" key={p._id}><div className="product-image"><img src={p.image} alt={p.name} loading="lazy"/></div><div className="product-info"><span className="category">{p.category}</span><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><strong>{money(p.price)}</strong><button disabled={p.stock < 1} onClick={()=>addToCart(p)}>{p.stock < 1 ? "Sold out" : "Add to cart +"}</button></div><small className="stock">{p.stock} in stock</small></div></article>)}</div> : <div className="empty">No products yet. Run the backend seed command to add demo products.</div>}
      </section>
      <section className="lower-grid">
        <section id="cart" className="panel"><div className="section-heading"><div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Your cart</h2></div><span className="muted">{cart.length} products</span></div>
          {cart.length ? <><div className="cart-list">{cart.map(x=><div className="cart-item" key={x._id}><img src={x.image} alt=""/><div className="cart-name"><strong>{x.name}</strong><small>{money(x.price)} each</small></div><div className="qty"><button onClick={()=>changeQty(x._id,-1)}>−</button><span>{x.quantity}</span><button onClick={()=>changeQty(x._id,1)}>+</button></div><strong>{money(x.price*x.quantity)}</strong><button className="remove" onClick={()=>setCart(c=>c.filter(y=>y._id!==x._id))}>×</button></div>)}</div><div className="total"><span>Total</span><strong>{money(total)}</strong></div><button className="checkout" disabled={busy} onClick={checkout}>{busy ? "Please wait..." : "Place order"}</button><small className="hint">Demo checkout: no payment is collected.</small></> : <div className="empty compact">Your cart is empty. Add a product to get started.</div>}
        </section>
        <section id="account" className="panel auth-panel"><p className="eyebrow">YOUR SHOPSPHERE ACCOUNT</p><h2>{user ? "Account ready" : mode === "login" ? "Welcome back" : "Create account"}</h2>
          {user ? <div className="signed-in"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><strong>{user.name}</strong><span>{user.email}</span><p>You are signed in and can place orders.</p></div> : <><div className="tabs"><button className={mode==="login"?"active":""} onClick={()=>setMode("login")}>Login</button><button className={mode==="register"?"active":""} onClick={()=>setMode("register")}>Register</button></div><form onSubmit={submitAuth}>{mode==="register" && <label>Full name<input name="name" value={form.name} onChange={updateForm} placeholder="Your name" required/></label>}<label>Email address<input type="email" name="email" value={form.email} onChange={updateForm} placeholder="you@example.com" required/></label><label>Password<input type="password" name="password" value={form.password} onChange={updateForm} placeholder="At least 8 characters" minLength="8" required/></label><button className="checkout" disabled={busy}>{busy ? "Please wait..." : mode==="login" ? "Sign in" : "Create account"}</button></form><small className="hint">Passwords are securely hashed by the API.</small></>}
        </section>
      </section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-mark">S</span> ShopSphere</a><span>Built with React · Node.js · Express · MongoDB</span><span>© {new Date().getFullYear()} ShopSphere</span></footer>
  </div>;
}