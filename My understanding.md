**Loom Video (must be set to public — anyone with the link):**
[https://www.loom.com/share/2581de7f735541b29556b6e7a62a7c11]

**1. What does each HTTP method in your API mean — GET, POST, PUT or PATCH, and DELETE? Why do we use different methods instead of just using POST for everything?**

_Your answer:_ GET ใช้ตอนอยากดูข้อมูลเฉยๆ ไม่เปลี่ยนแปลงอะไรในระบบเลย เหมือนเปิดอ่านเมนูร้านอาหาร POST ใช้ตอนสร้างสิ่งใหม่ขึ้นมา เช่น เพิ่มสินค้าเข้า array PATCH ใช้แก้ไขบางส่วนของสิ่งที่มีอยู่แล้ว ส่งมาแค่ field ที่อยากเปลี่ยนก็พอ ส่วน DELETE ใช้ลบออกจากระบบ
ใช้ POST ทั้งหมดได้ไหม — ได้ แต่จะยุ่งมาก ถ้าทุก route เป็น POST หมด เราต้องตั้งชื่อ route เองให้บอกความหมาย เช่น /deleteProduct หรือ /getProducts แทน การใช้ method ให้ถูกต้องทำให้แค่ดู method กับ URL ก็รู้ทันทีว่า request นั้นทำอะไร โดยไม่ต้องอ่านโค้ดข้างใน

---

**2. What is `express.json()` and what would happen if you left it out?**

_Your answer:_ เวลา client ส่ง POST หรือ PATCH มาพร้อม body เช่น { "name": "Keyboard", "price": 49.99 } ข้อมูลนั้นมาในรูปแบบ raw text ธรรมดา ยังไม่ใช่ JavaScript object
express.json() คือ middleware ที่แปลง text นั้นให้กลายเป็น object จริงๆ แล้วเก็บไว้ใน req.body
ถ้าเอาออก req.body จะเป็น undefined ทันที POST /products จะสร้างสินค้าไม่ได้เลยเพราะไม่รู้ว่า client ส่ง name และ price อะไรมา PATCH ก็แก้ไขอะไรไม่ได้

---

**3. What is the difference between `req.body`, `req.params`, and `req.query`? Give a real example from your API for each one.**

_Your answer:_ ทั้งสามอย่างเป็นวิธีที่ client ส่งข้อมูลมาให้เซิร์ฟเวอร์ แต่มาจากคนละที่
req.body — มาจากข้อมูลที่แนบมากับ request เช่น ตอน POST สร้างสินค้าใหม่ client ส่ง { "name": "Keyboard", "price": 49.99 } มาใน body เราอ่านได้จาก req.body.name และ req.body.price
req.params — มาจากส่วนที่กำหนดไว้ใน URL path ด้วย : ตัวอย่างเช่น route DELETE /products/:id เมื่อมีคนเรียก /products/1 Express จะดึงค่า "1" มาเก็บไว้ใน req.params.id อัตโนมัติ
req.query — มาจาก query string หลัง ? ใน URL เช่น เมื่อเรียก /products?name=keyboard เราอ่านค่าได้จาก req.query.name ซึ่งจะเท่ากับ "keyboard" ใช้สำหรับกรองหรือเรียงลำดับสินค้า

---

**4. What are HTTP status codes? List every status code you used in your API and explain why you chose it for that situation.**

_Your answer:_ Status code คือตัวเลขที่เซิร์ฟเวอร์ส่งกลับไปพร้อม response เพื่อบอก client ว่าผลลัพธ์เป็นอย่างไร แทนที่จะต้องอ่านข้อความทั้งหมด client แค่ดูตัวเลขก็รู้สถานะทันที
ใน API นี้ใช้ 4 codes:
200 OK — ใช้กับ GET ทุกตัว, PATCH และ DELETE ที่สำเร็จ แปลว่า request ผ่านและทำงานเสร็จสมบูรณ์
201 Created — ใช้กับ POST เท่านั้น เพราะไม่ใช่แค่ "ทำสำเร็จ" แต่มีสิ่งใหม่ถูกสร้างขึ้นในระบบ บอก client ได้ชัดกว่า 200
400 Bad Request — ใช้ตอน client ส่งข้อมูลผิดหรือไม่ครบ เช่น ไม่มี name หรือ price หรือส่ง price เป็น string แทนตัวเลข เป็น "ความผิดของ client" ไม่ใช่ของ server
404 Not Found — ใช้ตอนหาสินค้าไม่เจอใน array เช่น GET, PATCH หรือ DELETE ที่ใส่ id ที่ไม่มีอยู่จริง

---

**5. What is middleware? Describe what it does in your own words and give one example from your code.**

_Your answer:_ Middleware คือฟังก์ชันที่วิ่งอยู่ระหว่าง request กับ route handler — ทุก request ที่เข้ามาต้องผ่านมันก่อนถึงจะถึงโค้ดเรา มันรับ req, res และ next โดย next() คือสัญญาณบอกว่า "เสร็จแล้ว ส่งต่อไปได้"

---

**6. Why does the order of middleware matter in Express? What could go wrong if it were in the wrong order?**

_Your answer:_ Express อ่านและรัน middleware จากบนลงล่างตามลำดับที่เขียน ดังนั้น middleware ที่วางไว้ก่อนจะทำงานก่อนเสมอ

---

**7. Walk through what happens on the server, step by step, when a POST request is sent to `/products`.**

_Your answer:_ client ส่ง POST /products มาพร้อม body { "name": "Headphones", "price": 79.99, "quantity": 3 }
ขั้นที่ 1 — request เข้ามาถึง Express server ที่รันอยู่บน port 3000
ขั้นที่ 2 — logger middleware ทำงานก่อน พิมพ์ [timestamp] POST /products ออกมาใน terminal แล้วเรียก next()
ขั้นที่ 3 — express.json() แปลง raw JSON string ใน body ให้กลายเป็น JavaScript object แล้วเก็บไว้ใน req.body จากนั้นเรียก next()
ขั้นที่ 4 — Express จับคู่ path และ method กับ route POST /products ได้
ขั้นที่ 5 — โค้ดใน route ดึงค่าออกจาก req.body แล้ว validate ถ้าไม่มี name หรือ price ส่ง 400 กลับไปและหยุด
ขั้นที่ 6 — ถ้า validate ผ่าน สร้าง object ใหม่โดยใช้ String(Date.now()) เป็น id และเติม quantity เป็น 1 ถ้าไม่ได้ส่งมา
ขั้นที่ 7 — push object ใหม่นั้นเข้าไปใน products array
ขั้นที่ 8 — ส่ง res.status(201).json(newProduct) กลับไปหา client พร้อมสินค้าที่เพิ่งสร้าง

---

**8. What is CRUD? Map each operation to the HTTP method and route you used in your API.**

_Your answer:_ CRUD ย่อมาจาก Create, Read, Update, Delete เป็น 4 operations พื้นฐานที่ API เกือบทุกตัวต้องมี
CRUDHTTP MethodRouteสิ่งที่ทำCreatePOST/productsสร้างสินค้าใหม่ push เข้า arrayReadGET/productsดึงสินค้าทั้งหมด รองรับ filter และ sortReadGET/products/:idดึงสินค้าชิ้นเดียวตาม idUpdatePATCH/products/:idแก้ไขเฉพาะ field ที่ส่งมาDeleteDELETE/products/:idลบสินค้าออกจาก array
Read มีสอง route เพราะบางครั้งอยากดูทั้งหมด บางครั้งอยากดูแค่ชิ้นเดียวที่รู้ id แล้ว

---

**9. How does your API respond when something goes wrong — for example, when a product with a given ID does not exist?**

_Your answer:_ ทุก route ที่ต้องการ id จะเช็คก่อนเสมอว่าเจอสินค้านั้นไหม ถ้าไม่เจอส่ง 404 กลับทันทีพร้อม message บอก id ที่หาไม่เจอ แล้วหยุด ไม่รันโค้ดต่อ นอกจากนี้มี error handler ท้ายสุดเป็นตาข่ายรองรับ error ที่ไม่ได้คาดไว้ทุกชนิด

---

**10. What was the hardest part of building this API and what did you do to get past it?**

_Your answer:_
