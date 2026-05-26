const express = require("express");
const app = express();
const PORT = 3000;

// ===== MIDDLEWARE =====

// express.json() แปลง request body จาก JSON string → JavaScript object
// ถ้าไม่มีตัวนี้ req.body จะเป็น undefined เสมอ
app.use(express.json());

// Custom middleware: Request Logger
// ทำงานทุกครั้งที่มี request เข้ามา ก่อนถึง route
const requestLogger = (req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${now}] ${req.method} ${req.url}`);
  next(); // ต้องเรียก next() เพื่อส่งต่อไปยัง middleware/route ถัดไป
};
app.use(requestLogger);

// ===== IN-MEMORY DATABASE =====
// เก็บสินค้าใน array แทน database จริง (จะหายเมื่อ server restart)
let products = [
  { id: "1", name: "Keyboard", price: 49.99, quantity: 10 },
  { id: "2", name: "Mouse", price: 29.99, quantity: 5 },
];

// ===== ROUTES =====

// GET /products — ดึงสินค้าทั้งหมด
// รองรับ query string: ?name=keyboard (filter) และ ?sort=price (sort)
app.get("/products", (req, res) => {
  let result = [...products]; // copy array ก่อน ไม่แก้ต้นฉบับ

  // Filter ตามชื่อ: GET /products?name=keyboard
  if (req.query.name) {
    const keyword = req.query.name.toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(keyword));
  }

  // Sort ตามราคา: GET /products?sort=price
  if (req.query.sort === "price") {
    result.sort((a, b) => a.price - b.price);
  }

  res.status(200).json(result);
});

// GET /products/:id — ดึงสินค้าชิ้นเดียว
// :id คือ route parameter — ค่าจะอยู่ใน req.params.id
app.get("/products/:id", (req, res) => {
  const product = products.find((p) => p.id === req.params.id);

  if (!product) {
    // ถ้าไม่เจอ ส่ง 404 Not Found
    return res.status(404).json({ error: "Product not found" });
  }

  res.status(200).json(product);
});

// POST /products — เพิ่มสินค้าใหม่
app.post("/products", (req, res) => {
  const { name, price, quantity } = req.body;

  // Validation — ตรวจสอบข้อมูลที่จำเป็น
  if (!name || price === undefined) {
    return res.status(400).json({
      error: "Please provide both name and price",
    });
  }

  if (typeof price !== "number" || price < 0) {
    return res.status(400).json({
      error: "Price must be a positive number",
    });
  }

  const newProduct = {
    id: String(Date.now()), // ใช้ timestamp เป็น unique ID
    name,
    price,
    quantity: quantity ?? 1, // ถ้าไม่ส่งมา ใช้ default = 1
  };

  products.push(newProduct);

  // 201 Created — บอกว่าสร้างสำเร็จ (ต่างจาก 200 OK)
  res.status(201).json(newProduct);
});

// PUT /products/:id — อัปเดตสินค้า (เขียนทับทั้งหมด หรือบางส่วนก็ได้)
app.put("/products/:id", (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const { name, price, quantity } = req.body;

  // Validation
  if (price !== undefined && (typeof price !== "number" || price < 0)) {
    return res.status(400).json({
      error: "Price must be a positive number",
    });
  }

  // รวม object เดิมกับข้อมูลใหม่ที่ส่งมา (spread operator)
  products[index] = {
    ...products[index],
    ...(name !== undefined && { name }),
    ...(price !== undefined && { price }),
    ...(quantity !== undefined && { quantity }),
  };

  res.status(200).json(products[index]);
});

// DELETE /products/:id — ลบสินค้า
app.delete("/products/:id", (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const deleted = products.splice(index, 1)[0]; // ตัดออกจาก array

  res.status(200).json({
    message: "Product deleted successfully",
    product: deleted,
  });
});

// ===== ERROR HANDLING MIDDLEWARE =====
// ต้องวางไว้ล่างสุดเสมอ และต้องมี 4 parameters (err, req, res, next)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong. Please try again.",
  });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
