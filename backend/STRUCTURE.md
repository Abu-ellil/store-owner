# 📁 Complete Backend Directory Structure

```
backend/
│
├── 📄 package.json                    # Dependencies and scripts
├── 📄 .env.example                    # Environment variables template
├── 📄 .gitignore                      # Git ignore rules
│
├── 📚 Documentation
│   ├── 📄 README.md                   # Main documentation
│   ├── 📄 SETUP.md                    # Setup instructions
│   ├── 📄 BACKEND_SUMMARY.md          # Complete overview
│   ├── 📄 API_REFERENCE.md            # Quick API reference
│   └── 📄 api-tests.http              # API test collection
│
├── 📂 src/                            # Source code
│   │
│   ├── 📄 server.js                   # Express app entry point
│   │
│   ├── 📂 config/                     # Configuration files
│   │   └── 📄 database.js             # MongoDB connection
│   │
│   ├── 📂 models/                     # Mongoose schemas
│   │   ├── 📄 User.js                 # User model
│   │   ├── 📄 Store.js                # Store model
│   │   ├── 📄 Product.js              # Product model
│   │   └── 📄 Order.js                # Order model
│   │
│   ├── 📂 controllers/                # Business logic
│   │   ├── 📄 authController.js       # Authentication logic
│   │   ├── 📄 storeController.js      # Store management
│   │   ├── 📄 productController.js    # Product management
│   │   └── 📄 orderController.js      # Order management
│   │
│   ├── 📂 routes/                     # API routes
│   │   ├── 📄 authRoutes.js           # Auth endpoints
│   │   ├── 📄 storeRoutes.js          # Store endpoints
│   │   ├── 📄 productRoutes.js        # Product endpoints
│   │   └── 📄 orderRoutes.js          # Order endpoints
│   │
│   ├── 📂 middleware/                 # Express middleware
│   │   ├── 📄 auth.js                 # JWT authentication
│   │   └── 📄 upload.js               # File upload (Multer)
│   │
│   └── 📂 utils/                      # Utility functions
│       └── 📄 cloudinary.js           # Image upload utilities
│
└── 📂 uploads/                        # Temporary file storage
    └── 📄 .gitkeep                    # Keep directory in git
```

## 📊 File Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT REQUEST                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                       server.js                              │
│  • Express app initialization                                │
│  • Middleware setup (CORS, JSON parsing)                     │
│  • Route mounting                                            │
│  • Error handling                                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                        ROUTES                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ authRoutes   │  │ storeRoutes  │  │productRoutes │      │
│  │              │  │              │  │              │      │
│  │ /auth/*      │  │ /stores/*    │  │ /products/*  │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         │                  │                  │              │
│  ┌──────┴──────────────────┴──────────────────┴──────┐      │
│  │              orderRoutes                           │      │
│  │              /orders/*                             │      │
│  └──────────────────────┬─────────────────────────────┘      │
└─────────────────────────┼────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      MIDDLEWARE                              │
│  ┌──────────────────────┐  ┌──────────────────────┐         │
│  │   auth.js            │  │   upload.js          │         │
│  │  • protect()         │  │  • uploadImage       │         │
│  │  • restrictTo()      │  │  • File validation   │         │
│  │  • JWT verification  │  │  • Multer config     │         │
│  └──────────┬───────────┘  └──────────┬───────────┘         │
└─────────────┼──────────────────────────┼────────────────────┘
              │                          │
              ▼                          ▼
┌─────────────────────────────────────────────────────────────┐
│                     CONTROLLERS                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │authController│  │storeController│ │productController│    │
│  │              │  │              │  │              │      │
│  │• register()  │  │• createStore()│ │• createProduct()│   │
│  │• login()     │  │• updateStore()│ │• updateProduct()│   │
│  │• getMe()     │  │• getStores() │  │• getProducts()│     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│  ┌──────┴──────────────────┴──────────────────┴──────┐      │
│  │           orderController                         │      │
│  │           • createOrder()                         │      │
│  │           • updateOrderStatus()                   │      │
│  └──────────────────────┬────────────────────────────┘      │
└─────────────────────────┼────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                        MODELS                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   User.js    │  │  Store.js    │  │ Product.js   │      │
│  │              │  │              │  │              │      │
│  │ • Schema     │  │ • Schema     │  │ • Schema     │      │
│  │ • Validation │  │ • Validation │  │ • Validation │      │
│  │ • Methods    │  │ • Indexes    │  │ • Indexes    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│  ┌──────┴──────────────────┴──────────────────┴──────┐      │
│  │              Order.js                             │      │
│  │              • Schema with items                  │      │
│  │              • Auto-calculate total               │      │
│  └──────────────────────┬────────────────────────────┘      │
└─────────────────────────┼────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      UTILITIES                               │
│  ┌──────────────────────┐  ┌──────────────────────┐         │
│  │   cloudinary.js      │  │   database.js        │         │
│  │  • uploadToCloudinary│  │  • connectDB()       │         │
│  │  • deleteFromCloud   │  │  • MongoDB config    │         │
│  └──────────┬───────────┘  └──────────┬───────────┘         │
└─────────────┼──────────────────────────┼────────────────────┘
              │                          │
              ▼                          ▼
┌─────────────────────┐      ┌─────────────────────┐
│    CLOUDINARY       │      │      MONGODB        │
│   (Image Storage)   │      │     (Database)      │
└─────────────────────┘      └─────────────────────┘
```

## 🔄 Request Flow Example

### Example: Creating a Product

```
1. CLIENT
   ↓
   POST /api/products
   Authorization: Bearer token
   Body: { name, description, price, stock, image }

2. server.js
   ↓
   Routes to /api/products

3. productRoutes.js
   ↓
   POST / → uploadImage.single('image') → productValidation → createProduct

4. MIDDLEWARE
   ↓
   auth.js: protect() → Verify JWT token
   upload.js: uploadImage → Handle file upload

5. productController.js
   ↓
   createProduct()
   • Validate input
   • Get user's store
   • Check store approval
   • Upload image to Cloudinary
   • Create product in database

6. UTILITIES
   ↓
   cloudinary.js: uploadToCloudinary()
   • Upload image
   • Optimize
   • Return URL

7. MODELS
   ↓
   Product.js
   • Validate schema
   • Save to MongoDB

8. DATABASE
   ↓
   MongoDB stores the product

9. RESPONSE
   ↓
   {
     success: true,
     message: "Product created successfully",
     data: { product }
   }
```

## 📦 Module Dependencies

```
server.js
├── express
├── cors
├── dotenv
├── config/database.js
│   └── mongoose
├── routes/
│   ├── authRoutes.js
│   │   ├── express-validator
│   │   ├── controllers/authController.js
│   │   └── middleware/auth.js
│   ├── storeRoutes.js
│   │   ├── express-validator
│   │   ├── controllers/storeController.js
│   │   ├── middleware/auth.js
│   │   └── middleware/upload.js
│   ├── productRoutes.js
│   │   ├── express-validator
│   │   ├── controllers/productController.js
│   │   ├── middleware/auth.js
│   │   └── middleware/upload.js
│   └── orderRoutes.js
│       ├── express-validator
│       ├── controllers/orderController.js
│       └── middleware/auth.js
└── middleware/
    ├── auth.js
    │   ├── jsonwebtoken
    │   └── models/User.js
    └── upload.js
        └── multer
```

## 🎯 Key Components

### 1. Authentication Flow
```
Register/Login → Generate JWT → Store token → Use in requests → Verify token → Access granted
```

### 2. Store Application Flow
```
User registers → Apply for store → Upload images → Admin reviews → Approve/Reject → Store active
```

### 3. Product Management Flow
```
Store approved → Create product → Upload image → Product listed → Update/Delete as needed
```

### 4. Order Flow
```
Customer browses → Adds to cart → Creates order → Stock reduced → Store processes → Status updates → Delivered
```

## 📝 File Purposes

| File | Purpose | Key Functions |
|------|---------|---------------|
| `server.js` | App entry point | Initialize Express, mount routes |
| `database.js` | DB connection | Connect to MongoDB |
| `User.js` | User model | Schema, password hashing |
| `Store.js` | Store model | Schema, validation, indexes |
| `Product.js` | Product model | Schema, validation |
| `Order.js` | Order model | Schema, auto-calculate total |
| `authController.js` | Auth logic | Register, login, get user |
| `storeController.js` | Store logic | CRUD operations |
| `productController.js` | Product logic | CRUD operations |
| `orderController.js` | Order logic | Create, update, cancel |
| `authRoutes.js` | Auth endpoints | Define auth routes |
| `storeRoutes.js` | Store endpoints | Define store routes |
| `productRoutes.js` | Product endpoints | Define product routes |
| `orderRoutes.js` | Order endpoints | Define order routes |
| `auth.js` | Auth middleware | JWT verification, RBAC |
| `upload.js` | Upload middleware | Multer configuration |
| `cloudinary.js` | Image utilities | Upload/delete images |

## 🚀 Getting Started

1. **Install dependencies**: `npm install`
2. **Setup environment**: Copy `.env.example` to `.env`
3. **Start MongoDB**: Ensure MongoDB is running
4. **Run server**: `npm run dev`
5. **Test API**: Use `api-tests.http` or Postman

## 📚 Documentation Files

- **README.md**: Complete API documentation
- **SETUP.md**: Detailed setup instructions
- **BACKEND_SUMMARY.md**: Architecture overview
- **API_REFERENCE.md**: Quick API reference
- **api-tests.http**: Ready-to-use API tests

---

**Your backend is fully structured and ready to use! 🎉**
