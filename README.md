# 🧵 Vinod Textile — Event Fabric Ordering Platform

> Premium event decoration fabric manufacturing unit — Order management system with bulk pricing, custom design uploads, and admin dashboard.

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express 5 |
| Database | MongoDB + Mongoose |
| Storage | Cloudinary (images + audio) |
| Auth | JWT (RS256) |
| Icons | Lucide React |
| Rate Limiting | express-rate-limit |

---

## ⚡ Rate Limits

| Route | Limit |
|-------|-------|
| Global (all routes) | 100 requests / 15 min |
| `/api/auth/*` | 10 requests / 15 min |
| `/api/upload/*` | 20 uploads / hour |
| `/api/orders` | 30 orders / hour |

---

## 📁 Project Structure

```
vinod-textile/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── cloudinary.js      # Cloudinary + Multer setup
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── authMiddleware.js  # protect + isAdmin
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── userRoutes.js
│   │   ├── uploadRoutes.js
│   │   └── adminRoutes.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── shared/
    │   │   │   ├── Navbar.jsx
    │   │   │   ├── ProductCard.jsx
    │   │   │   └── StatusBadge.jsx
    │   │   └── admin/
    │   │       └── AdminLayout.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── public/
    │   │   │   ├── Home.jsx
    │   │   │   ├── Products.jsx
    │   │   │   ├── ProductDetail.jsx
    │   │   │   ├── Login.jsx
    │   │   │   └── Register.jsx
    │   │   ├── user/
    │   │   │   ├── CreateOrder.jsx
    │   │   │   └── Profile.jsx
    │   │   └── admin/
    │   │       ├── Dashboard.jsx
    │   │       ├── Orders.jsx
    │   │       ├── Products.jsx
    │   │       └── Users.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Setup & Running

### 1. Backend

```bash
cd backend
npm install

# Copy env and fill in values
cp .env.example .env

npm run dev
```

**Required `.env` values:**
```env
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_long_random_secret
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLIENT_URL=http://localhost:5173
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🔌 API Reference

### Auth
```
POST /api/auth/register   → { name, email, password, phone }
POST /api/auth/login      → { email, password }
```

### Products (Public)
```
GET /api/products         → ?category=&isPopular=&isNew=&search=
GET /api/products/:id
```

### Orders (User)
```
POST /api/orders          → { productId, quantity, customDesign }
GET  /api/orders/user
```

### User
```
GET  /api/user/profile
PUT  /api/user/profile    → { name, phone, profileImage }
GET  /api/user/favorites
POST /api/user/favorites/:productId
DELETE /api/user/favorites/:productId
```

### Upload
```
POST /api/upload/image    → multipart/form-data { image }
POST /api/upload/audio    → multipart/form-data { audio }
```

### Admin (requires admin JWT)
```
GET    /api/admin/dashboard
GET    /api/admin/orders      → ?status=&category=
PUT    /api/admin/orders/:id/status  → { status, adminNote }
DELETE /api/admin/orders/:id
POST   /api/admin/products
PUT    /api/admin/products/:id
DELETE /api/admin/products/:id
GET    /api/admin/users
DELETE /api/admin/users/:id
```

---

## 💰 Pricing Logic

```js
// 10% discount for bulk orders > 500 units
const total = qty > 500 ? pricePerUnit * qty * 0.9 : pricePerUnit * qty;
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#6A0DAD` (Royal Purple) |
| Primary Light | `#8B2FC9` |
| Primary Dark | `#4A0080` |
| Accent | `#FFD700` (Gold) |
| Background | `#F5F0FF` (Lavender) |
| Font Display | Playfair Display |
| Font Body | DM Sans |

---

## 🛡️ Security Features

- Passwords hashed with **bcrypt** (12 rounds)
- JWT tokens expire in **7 days**
- Admin routes protected by `protect` + `isAdmin` middleware
- CORS whitelist (only allowed origins)
- 4-tier rate limiting
- Password never returned in API responses (`toJSON` override)

---

## 🚢 Deployment

| Service | Platform |
|---------|----------|
| Frontend | Vercel / Netlify |
| Backend | Render / Railway |
| Database | MongoDB Atlas |
| Media | Cloudinary |
