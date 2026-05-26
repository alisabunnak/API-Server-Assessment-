# CLAUDE.md — Shopping Cart REST API

## Project Overview

A REST API for managing shopping cart products, built with Express.js.
This is a learning assessment project — code must be readable and explainable.

**Primary goal:** Working CRUD API with clear, well-reasoned code.
**Audience:** Instructor reviewing code + video explanation.

Optimize for:

- Clarity over cleverness — every line must be explainable out loud
- Correct HTTP semantics (status codes, methods, response shapes)
- Meaningful error messages that tell the user what to do

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** JavaScript (CommonJS — `require`, not `import`)
- **Storage:** In-memory array (no database required for core)
- **Dev server:** `node --watch index.js` (no nodemon)
- **Testing:** REST Client extension (`.http` files) or Postman

Do not introduce:

- TypeScript (unless explicitly requested)
- Additional frameworks or ORMs
- External validation libraries (write validation manually)

---

## File Structure

### Core (required)

```
shopping-cart-api/
├── index.js            → server setup, middleware, routes, error handler
├── requests.http       → test requests for REST Client
├── my-understanding.md → answers to 10 understanding questions
└── package.json
```

### With stretch goals

```
shopping-cart-api/
├── index.js
├── routes/
│   └── products.js     → routes only, uses express.Router()
├── models/
│   └── Product.js      → MongoDB schema (stretch only)
├── requests.http
├── my-understanding.md
└── package.json
```

---

## Data Shape

```js
// Every product must have these four fields
{
  id: String(Date.now()),  // auto-generated on POST
  name: "Keyboard",        // string, required
  price: 49.99,            // number, required, must be >= 0
  quantity: 1              // number, required, defaults to 1 if omitted
}
```

---

## API Routes

| Method    | Route           | Status (success) | Description                |
| --------- | --------------- | ---------------- | -------------------------- |
| GET       | `/products`     | 200              | Return all products        |
| GET       | `/products/:id` | 200              | Return one product by ID   |
| POST      | `/products`     | 201              | Add a new product          |
| PUT/PATCH | `/products/:id` | 200              | Update an existing product |
| DELETE    | `/products/:id` | 200              | Remove a product           |

### Query strings (at least one required)

- `?name=keyboard` — filter products by name (case-insensitive)
- `?sort=price` — sort results by price ascending

---

## HTTP Status Codes

Always return the correct code — do not default everything to 200.

| Code | When to use                                       |
| ---- | ------------------------------------------------- |
| 200  | Successful GET, PUT/PATCH, DELETE                 |
| 201  | Successful POST (a new resource was created)      |
| 400  | Missing required field or invalid data type       |
| 404  | Product with given ID does not exist              |
| 500  | Unexpected server error (caught by error handler) |

---

## Middleware Rules

Order matters — Express runs middleware top to bottom.

```
1. express.json()       ← must be first, parses request body
2. requestLogger        ← custom logger, runs on every request
3. routes               ← GET, POST, PUT, DELETE handlers
4. error handler        ← must be last, has 4 params (err, req, res, next)
```

### Custom middleware required

At minimum, write a request logger:

```js
const requestLogger = (req, res, next) => {
  console.log(`${req.method} ${req.url} — ${new Date().toISOString()}`);
  next(); // always call next() or the request hangs
};
app.use(requestLogger);
```

### Error handling middleware required

Must be placed at the bottom of the file, after all routes:

```js
// 4 parameters = error handling middleware (Express detects this automatically)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});
```

---

## Validation Rules

Validate on POST (and optionally on PUT/PATCH):

- `name` — must be present, must be a non-empty string
- `price` — must be present, must be a number, must be >= 0
- `quantity` — optional on POST (default to 1), must be a number if provided

On failure, return `400` with a message that tells the user what to fix:

```js
// Good — tells user what to do
{ "error": "Please provide both name and price" }

// Bad — vague and unhelpful
{ "error": "Bad request" }
```

---

## Coding Conventions

- Use `const` for values that don't change, `let` only when reassignment is needed
- Use `array.find()` to locate a product, `array.findIndex()` when you need to modify it
- Use `array.splice()` to remove an item by index
- Use spread `{ ...existing, ...updates }` to merge updates on PUT/PATCH
- Use `req.params.id` for route parameters, `req.query.name` for query strings
- Use `return res.status(400).json(...)` to stop execution after sending a response
- Keep all route logic inside `index.js` (or `routes/products.js` for stretch goal)
- No commented-out code blocks in final submission

---

## Error Message Style

- Be specific: say what field is missing or wrong
- Use imperative tone: "Provide a name", not "Name was not provided"
- Never expose stack traces to the client
- Console errors server-side are fine; JSON responses to client must be clean

---

## requests.http — Test File

Always keep this file up to date. Cover all five routes plus edge cases:

```http
### Get all products
GET http://localhost:3000/products

### Filter by name
GET http://localhost:3000/products?name=keyboard

### Sort by price
GET http://localhost:3000/products?sort=price

### Get single product (valid ID)
GET http://localhost:3000/products/1

### Get single product (invalid ID — expect 404)
GET http://localhost:3000/products/9999

### Add a product
POST http://localhost:3000/products
Content-Type: application/json

{
  "name": "Monitor",
  "price": 299.99,
  "quantity": 2
}

### Add product without name (expect 400)
POST http://localhost:3000/products
Content-Type: application/json

{
  "price": 49.99
}

### Update a product
PUT http://localhost:3000/products/1
Content-Type: application/json

{
  "price": 39.99
}

### Delete a product
DELETE http://localhost:3000/products/1
```

---

## Commands

```bash
# Install dependencies
npm install express

# Run server (auto-restarts on file change)
node --watch index.js

# No build, lint, or test commands required for this project
```

---

## Stretch Goals (only if core is complete)

### 1. Move routes to `routes/products.js`

Use `express.Router()`. Import and mount in `index.js`:

```js
// routes/products.js
const router = require("express").Router();
// ... route handlers here
module.exports = router;

// index.js
const productRoutes = require("./routes/products");
app.use("/products", productRoutes);
```

### 2. MongoDB with Mongoose

- Connect to MongoDB Atlas
- Create `models/Product.js` with a Mongoose schema
- Replace in-memory array operations with async Mongoose calls
- Wrap async route handlers in try/catch and pass errors to `next(err)`

### 3. Input validation

- Reject requests with missing required fields → 400
- Reject non-numeric price → 400
- Reject negative price → 400

---

## Safety Rules

- Do not add authentication or sessions — out of scope
- Do not modify the port without updating `requests.http`
- Do not use `process.exit()` to handle errors
- Never send a response twice in the same route handler
  (always use `return res.json(...)` after error responses)

---
