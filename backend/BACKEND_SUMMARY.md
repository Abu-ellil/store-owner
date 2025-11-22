# Backend API Summary

## 📁 Complete File Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js              # MongoDB connection configuration
│   │
│   ├── controllers/
│   │   ├── authController.js        # User registration, login, get current user
│   │   ├── storeController.js       # Store CRUD operations, approval workflow
│   │   └── productController.js     # Product CRUD operations
│   │
│   ├── middleware/
│   │   ├── auth.js                  # JWT authentication & role-based authorization
│   │   └── upload.js                # Multer file upload configuration
│   │
│   ├── models/
│   │   ├── User.js                  # User schema with password hashing
│   │   ├── Store.js                 # Store schema with validation
│   │   └── Product.js               # Product schema
│   │
│   ├── routes/
│   │   ├── authRoutes.js            # Authentication endpoints
│   │   ├── storeRoutes.js           # Store management endpoints
│   │   └── productRoutes.js         # Product management endpoints
│   │
│   ├── utils/
│   │   └── cloudinary.js            # Cloudinary upload/delete utilities
│   │
│   └── server.js                    # Express app entry point
│
├── uploads/                          # Temporary file upload directory
│   └── .gitkeep
│
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore rules
├── package.json                      # Dependencies and scripts
├── README.md                         # API documentation
├── SETUP.md                          # Setup instructions
└── api-tests.http                    # API test collection
```

## 🔑 Key Features Implemented

### 1. Authentication System
- ✅ User registration with validation
- ✅ Secure password hashing (bcrypt)
- ✅ JWT token generation and verification
- ✅ Protected routes middleware
- ✅ Role-based access control (User, Store Owner, Admin)

### 2. Store Management
- ✅ Apply for store registration
- ✅ Upload store image and owner ID
- ✅ Update store information
- ✅ Get store by owner
- ✅ Get all approved stores with filtering
- ✅ Store approval/rejection workflow (Admin)
- ✅ Soft delete (deactivate) stores
- ✅ GPS location support

### 3. Product Management
- ✅ Create products with image upload
- ✅ Update product information
- ✅ Delete products (soft delete)
- ✅ Get products by store
- ✅ Stock management
- ✅ Store ownership validation

### 4. Image Upload & Management
- ✅ Multer for local file handling
- ✅ Cloudinary integration for cloud storage
- ✅ Automatic image optimization
- ✅ Multiple file upload support
- ✅ File type and size validation

### 5. Data Validation
- ✅ Express Validator for input validation
- ✅ Mongoose schema validation
- ✅ Custom validation rules
- ✅ Error message formatting

## 📊 Database Schemas

### User Schema
```javascript
{
  firstName: String (required)
  lastName: String (required)
  phone: String (required, unique)
  password: String (required, hashed)
  role: String (enum: user, store_owner, admin)
  isActive: Boolean
  timestamps: true
}
```

### Store Schema
```javascript
{
  ownerId: ObjectId (ref: User)
  name: String (required, 3-100 chars)
  address: String (required)
  gpsLocation: { lat: Number, lng: Number }
  bio: String (required, max 500 chars)
  image: String (required)
  category: String (enum: food, electronics, etc.)
  ownerIdImage: String (required)
  status: String (enum: pending, approved, rejected)
  rejectionReason: String
  isActive: Boolean
  rating: Number (0-5)
  totalReviews: Number
  timestamps: true
}
```

### Product Schema
```javascript
{
  storeId: ObjectId (ref: Store)
  name: String (required, max 200 chars)
  description: String (required, max 1000 chars)
  price: Number (required, min: 0)
  image: String (required)
  stock: Number (required, min: 0)
  isActive: Boolean
  timestamps: true
}
```

## 🛣️ API Routes Summary

### Authentication Routes (`/api/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Login user | Public |
| GET | `/me` | Get current user | Private |

### Store Routes (`/api/stores`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all approved stores | Public |
| GET | `/:id` | Get store by ID | Public |
| POST | `/` | Apply for store | Private |
| GET | `/owner/me` | Get current user's store | Private |
| PUT | `/:id` | Update store | Private (Owner) |
| DELETE | `/:id` | Deactivate store | Private (Owner) |
| PATCH | `/:id/status` | Approve/reject store | Private (Admin) |

### Product Routes (`/api/products`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/store/:storeId` | Get products by store | Public |
| GET | `/:id` | Get product by ID | Public |
| POST | `/` | Create product | Private (Owner) |
| PUT | `/:id` | Update product | Private (Owner) |
| DELETE | `/:id` | Delete product | Private (Owner) |

## 🔐 Security Features

1. **Password Security**
   - Bcrypt hashing with salt rounds
   - Passwords never returned in responses
   - Secure password comparison

2. **JWT Authentication**
   - Token-based authentication
   - 30-day token expiration
   - Bearer token format
   - Token verification middleware

3. **Authorization**
   - Role-based access control
   - Ownership verification
   - Admin-only routes

4. **Input Validation**
   - Express Validator for all inputs
   - Mongoose schema validation
   - File type and size restrictions

5. **Error Handling**
   - Centralized error handling
   - Safe error messages (no sensitive data)
   - Development vs production error details

## 📦 Dependencies

### Production Dependencies
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variables
- `express-validator` - Input validation
- `multer` - File upload handling
- `cloudinary` - Image hosting
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing

### Development Dependencies
- `nodemon` - Auto-restart server on changes

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Then edit .env with your credentials

# Start development server
npm run dev

# Start production server
npm start
```

## 🔄 Integration with React Native App

To connect your React Native app to this backend:

1. **Update API Base URL**
   ```javascript
   // In your React Native app
   const API_URL = 'http://localhost:5000/api';
   // Or for physical device: 'http://YOUR_IP:5000/api'
   ```

2. **Store JWT Token**
   ```javascript
   // After login, store token
   await AsyncStorage.setItem('token', response.data.token);
   ```

3. **Add Token to Requests**
   ```javascript
   const token = await AsyncStorage.getItem('token');
   const response = await fetch(`${API_URL}/stores/owner/me`, {
     headers: {
       'Authorization': `Bearer ${token}`,
       'Content-Type': 'application/json'
     }
   });
   ```

4. **Update Zustand Stores**
   - Replace mock API calls with real API calls
   - Handle loading and error states
   - Update data structures to match API responses

## 📝 Example API Usage

### 1. Register and Login
```javascript
// Register
const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Doe',
    phone: '1234567890',
    password: 'password123'
  })
});

// Login
const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '1234567890',
    password: 'password123'
  })
});

const { token } = await loginResponse.json();
```

### 2. Create Store
```javascript
const formData = new FormData();
formData.append('name', 'My Store');
formData.append('address', '123 Main St');
formData.append('bio', 'Great store');
formData.append('category', 'electronics');
formData.append('image', {
  uri: imageUri,
  type: 'image/jpeg',
  name: 'store.jpg'
});

const response = await fetch('http://localhost:5000/api/stores', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});
```

### 3. Update Store
```javascript
const response = await fetch(`http://localhost:5000/api/stores/${storeId}`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Updated Store Name',
    bio: 'Updated bio'
  })
});
```

## 🎯 Next Steps

1. ✅ Backend API is ready
2. 📱 Update React Native app to use real API
3. 🧪 Test all endpoints thoroughly
4. 🔒 Add rate limiting for production
5. 📊 Add logging and monitoring
6. 🚀 Deploy to cloud (Heroku, AWS, etc.)

## 💡 Tips for Development

1. **Use the REST Client extension** in VS Code to test APIs quickly
2. **Check server logs** for detailed error messages
3. **Use MongoDB Compass** to view database contents
4. **Test with Postman** for complex requests
5. **Keep .env file secure** - never commit it

## 🐛 Debugging

- **Check MongoDB connection**: Ensure MongoDB is running
- **Verify environment variables**: Double-check .env file
- **Check token format**: Should be `Bearer <token>`
- **Review server logs**: Look for error messages
- **Test with simple requests first**: Start with health check

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT.io](https://jwt.io/)
- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [MongoDB Documentation](https://docs.mongodb.com/)

---

**Your backend is now ready to use! 🎉**

Start the server with `npm run dev` and begin testing the endpoints.
