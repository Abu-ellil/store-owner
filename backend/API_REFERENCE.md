# 🚀 API Quick Reference Guide

## Base URL
```
http://localhost:5000/api
```

## 📋 Table of Contents
1. [Authentication](#authentication)
2. [Stores](#stores)
3. [Products](#products)
4. [Orders](#orders)
5. [Common Response Formats](#common-response-formats)
6. [Error Codes](#error-codes)

---

## 🔐 Authentication

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "1234567890",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "1234567890",
      "role": "store_owner"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "phone": "1234567890",
  "password": "password123"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer {token}
```

---

## 🏪 Stores

### Get All Approved Stores
```http
GET /stores
GET /stores?category=electronics
GET /stores?page=1&limit=10
```

### Get Store by ID
```http
GET /stores/{storeId}
```

### Get My Store
```http
GET /stores/owner/me
Authorization: Bearer {token}
```

### Apply for Store
```http
POST /stores
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Tech Haven",
  "address": "123 Main St, New York, NY",
  "bio": "Your one-stop shop for tech",
  "category": "electronics",
  "gpsLocation": {
    "lat": 40.7128,
    "lng": -74.0060
  },
  "image": "https://cloudinary.com/...",
  "ownerIdImage": "https://cloudinary.com/..."
}
```

**Categories:** `food`, `electronics`, `clothing`, `books`, `beauty`, `sports`, `home`, `other`

### Update Store
```http
PUT /stores/{storeId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Store Name",
  "bio": "Updated description",
  "address": "New address"
}
```

### Deactivate Store
```http
DELETE /stores/{storeId}
Authorization: Bearer {token}
```

### Approve/Reject Store (Admin Only)
```http
PATCH /stores/{storeId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "approved"
}
// OR
{
  "status": "rejected",
  "rejectionReason": "Incomplete documentation"
}
```

---

## 📦 Products

### Get Products by Store
```http
GET /products/store/{storeId}
GET /products/store/{storeId}?page=1&limit=10
```

### Get Product by ID
```http
GET /products/{productId}
```

### Create Product
```http
POST /products
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "iPhone 15 Pro",
  "description": "Latest iPhone with advanced features",
  "price": 999.99,
  "stock": 50,
  "image": "https://cloudinary.com/..."
}
```

### Update Product
```http
PUT /products/{productId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "iPhone 15 Pro - Updated",
  "price": 899.99,
  "stock": 45
}
```

### Delete Product
```http
DELETE /products/{productId}
Authorization: Bearer {token}
```

---

## 🛒 Orders

### Create Order
```http
POST /orders
Authorization: Bearer {token}
Content-Type: application/json

{
  "storeId": "store_id_here",
  "items": [
    {
      "productId": "product_id_1",
      "quantity": 2
    },
    {
      "productId": "product_id_2",
      "quantity": 1
    }
  ],
  "deliveryAddress": "456 Delivery St, City",
  "notes": "Please deliver before 5 PM"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "...",
    "storeId": "...",
    "customerId": "...",
    "items": [...],
    "totalAmount": 1999.98,
    "status": "pending",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Get My Store's Orders
```http
GET /orders/store/me
Authorization: Bearer {token}

# With filters
GET /orders/store/me?status=pending
GET /orders/store/me?page=1&limit=10
```

**Order Statuses:** `pending`, `preparing`, `ready_for_delivery`, `delivered`, `cancelled`

### Get Order by ID
```http
GET /orders/{orderId}
Authorization: Bearer {token}
```

### Update Order Status (Store Owner)
```http
PATCH /orders/{orderId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "preparing"
}
```

**Status Flow:**
```
pending → preparing → ready_for_delivery → delivered
         ↓
      cancelled
```

### Cancel Order
```http
PATCH /orders/{orderId}/cancel
Authorization: Bearer {token}
Content-Type: application/json

{
  "cancelReason": "Customer requested cancellation"
}
```

---

## 📄 Common Response Formats

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [...],
  "totalPages": 5,
  "currentPage": 1,
  "total": 50
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

---

## ⚠️ Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

---

## 🔑 Authentication Headers

All protected routes require:
```http
Authorization: Bearer {your_jwt_token}
```

Get your token from:
- `/auth/register` response
- `/auth/login` response

Token expires in: **30 days**

---

## 📝 Field Validations

### User
- `firstName`: Required, string
- `lastName`: Required, string
- `phone`: Required, unique, 10-15 digits
- `password`: Required, min 6 characters

### Store
- `name`: Required, 3-100 characters
- `address`: Required
- `bio`: Required, max 500 characters
- `category`: Required, one of the valid categories
- `image`: Required, URL or file
- `ownerIdImage`: Required, URL or file
- `gpsLocation`: Optional, {lat: number, lng: number}

### Product
- `name`: Required, max 200 characters
- `description`: Required, max 1000 characters
- `price`: Required, number ≥ 0
- `stock`: Required, integer ≥ 0
- `image`: Required, URL or file

### Order
- `storeId`: Required
- `items`: Required, array with at least 1 item
- `items[].productId`: Required
- `items[].quantity`: Required, integer ≥ 1
- `deliveryAddress`: Optional
- `notes`: Optional, max 500 characters

---

## 🎯 Quick Start Examples

### 1. Complete User Flow
```javascript
// 1. Register
const registerRes = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Doe',
    phone: '1234567890',
    password: 'password123'
  })
});
const { token } = await registerRes.json();

// 2. Apply for store
const storeRes = await fetch('http://localhost:5000/api/stores', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'My Store',
    address: '123 Main St',
    bio: 'Great store',
    category: 'electronics',
    image: 'https://...',
    ownerIdImage: 'https://...'
  })
});

// 3. Create product (after store is approved)
const productRes = await fetch('http://localhost:5000/api/products', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'iPhone 15',
    description: 'Latest iPhone',
    price: 999.99,
    stock: 50,
    image: 'https://...'
  })
});
```

### 2. Customer Order Flow
```javascript
// 1. Browse stores
const storesRes = await fetch('http://localhost:5000/api/stores');
const { data: stores } = await storesRes.json();

// 2. View products
const productsRes = await fetch(`http://localhost:5000/api/products/store/${storeId}`);
const { data: products } = await productsRes.json();

// 3. Create order
const orderRes = await fetch('http://localhost:5000/api/orders', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    storeId: storeId,
    items: [
      { productId: product1Id, quantity: 2 },
      { productId: product2Id, quantity: 1 }
    ],
    deliveryAddress: '456 Delivery St'
  })
});
```

### 3. Store Owner Order Management
```javascript
// 1. Get pending orders
const ordersRes = await fetch('http://localhost:5000/api/orders/store/me?status=pending', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// 2. Update order status
const updateRes = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ status: 'preparing' })
});
```

---

## 🔧 Testing Tools

### Using cURL
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","phone":"1234567890","password":"password123"}'

# Get stores
curl http://localhost:5000/api/stores

# With authentication
curl http://localhost:5000/api/stores/owner/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using VS Code REST Client
Install the "REST Client" extension and use the `api-tests.http` file.

### Using Postman
1. Create a new collection
2. Set base URL variable: `http://localhost:5000/api`
3. Set token variable after login
4. Use `{{baseUrl}}` and `{{token}}` in requests

---

## 💡 Pro Tips

1. **Always check the response** - All responses include a `success` field
2. **Store the token securely** - Use AsyncStorage in React Native
3. **Handle errors gracefully** - Check for `errors` array in failed responses
4. **Use pagination** - Don't fetch all records at once
5. **Validate on frontend too** - Don't rely only on backend validation
6. **Test with Postman first** - Before integrating with your app
7. **Check order status flow** - Not all transitions are valid
8. **Monitor stock levels** - Orders will fail if stock is insufficient

---

**Need help?** Check the full documentation in `README.md` and `SETUP.md`
