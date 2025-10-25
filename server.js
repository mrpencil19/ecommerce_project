const express = require("express");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

const uri = process.env.MONGO_URI;

const client = new MongoClient(uri);
let db;

async function connectDB() {
  await client.connect();
  db = client.db("ecommerce");
  console.log("✅ MongoDB Connected");
}
connectDB();

// ---------- ROUTES ----------

// Signup
app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await db.collection("users").findOne({ email });
  if (existingUser) return res.status(400).json({ message: "Email already registered" });

  await db.collection("users").insertOne({ name, email, password, cart: [], orders: [] });
  res.json({ message: "Signup successful" });
});

// Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await db.collection("users").findOne({ email, password });
  if (!user) return res.status(400).json({ message: "Invalid credentials" });
  res.json({ message: "Login successful", userId: user._id });
});

// Get Products (paginated)
app.get("/api/products", async (req, res) => {
  const skip = parseInt(req.query.skip) || 0;
  const limit = 4;
  const products = await db.collection("products").find().skip(skip).limit(limit).toArray();
  res.json(products);
});

// Add to Cart
app.post("/api/cart/:userId", async (req, res) => {
  const { userId } = req.params;
  const { productId } = req.body;
  const product = await db.collection("products").findOne({ _id: new ObjectId(productId) });
  await db.collection("users").updateOne(
    { _id: new ObjectId(userId) },
    { $push: { cart: product } }
  );
  res.json({ message: "Added to cart" });
});

// Get Cart
app.get("/api/cart/:userId", async (req, res) => {
  const user = await db.collection("users").findOne({ _id: new ObjectId(req.params.userId) });
  res.json(user.cart || []);
});

// Place Order
app.post("/api/order/:userId", async (req, res) => {
  const { userId } = req.params;
  const user = await db.collection("users").findOne({ _id: new ObjectId(userId) });
  await db.collection("users").updateOne(
    { _id: new ObjectId(userId) },
    { $set: { cart: [] }, $push: { orders: { items: user.cart, date: new Date() } } }
  );
  res.json({ message: "Order placed successfully" });
});

// Get Orders
app.get("/api/orders/:userId", async (req, res) => {
  const user = await db.collection("users").findOne({ _id: new ObjectId(req.params.userId) });
  res.json(user.orders || []);
});
// ===== Get Profile =====
app.get("/api/profile/:userId", async (req, res) => {
  try {
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(req.params.userId) },
      { projection: { password: 0 } } // hide password for security
    );

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile", error: err });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
