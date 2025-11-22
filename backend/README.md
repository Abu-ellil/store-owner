# Store Owner Backend API

A comprehensive Express.js backend API for the Store Owner mobile application. This API handles store management, product management, user authentication, and more.

## Features

- 🔐 **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (User, Store Owner, Admin)
  - Secure password hashing with bcrypt

- 🏪 **Store Management**
  - Apply for store registration
  - Update store information
  - Store approval/rejection workflow
  - Get store by owner or ID
  - List all approved stores with filtering

- 📦 **Product Management**
  - Create, read, update, delete products
  - Image upload support
  - Stock management
  - Store-based product filtering

- 📸 **Image Upload**
  - Cloudinary integration
  - Automatic image optimization
  - Multiple image upload support

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer + Cloudinary
- **Validation**: Express Validator

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── storeController.js   # Store management logic
│   │   └── productController.js # Product management logic
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication & authorization
│   │   └── upload.js            # Multer file upload configuration
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Store.js             # Store schema
│   │   └── Product.js           # Product schema
│   ├── routes/
│   │   ├── authRoutes.js        # Authentication routes
│   │   ├── storeRoutes.js       # Store routes
│   │   └── productRoutes.js     # Product routes
│   ├── utils/
│   │   └── cloudinary.js        # Cloudinary utilities
│   └── server.js                # Express app entry point
├── uploads/                      # Temporary upload directory
├── .env.example                  # Environment variables template
├── package.json
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the backend directory:
   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/store-owner
   JWT_SECRET=your_super_secret_jwt_key_here
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   NODE_ENV=development
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

5. **Run the server**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |

### Stores

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/stores` | Get all approved stores | Public |
| GET | `/api/stores/:id` | Get store by ID | Public |
| POST | `/api/stores` | Apply for store | Private |
| GET | `/api/stores/owner/me` | Get current user's store | Private |
| PUT | `/api/stores/:id` | Update store info | Private (Owner) |
| DELETE | `/api/stores/:id` | Deactivate store | Private (Owner) |
| PATCH | `/api/stores/:id/status` | Approve/reject store | Private (Admin) |

### Products

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products/store/:storeId` | Get products by store | Public |
| GET | `/api/products/:id` | Get product by ID | Public |
| POST | `/api/products` | Create product | Private (Owner) |
| PUT | `/api/products/:id` | Update product | Private (Owner) |
| DELETE | `/api/products/:id` | Delete product | Private (Owner) |

## Request Examples

### Register User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "1234567890",
  "password": "password123"
}
```

### Apply for Store

```bash
POST /api/stores
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "name": "My Awesome Store",
  "address": "123 Main St, City",
  "bio": "We sell amazing products",
  "category": "electronics",
  "gpsLocation": {
    "lat": 40.7128,
    "lng": -74.0060
  },
  "image": <file>,
  "ownerIdImage": <file>
}
```

### Update Store

```bash
PUT /api/stores/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Store Name",
  "bio": "Updated store description",
  "address": "New Address"
}
```

### Create Product

```bash
POST /api/products
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "name": "Product Name",
  "description": "Product description",
  "price": 29.99,
  "stock": 100,
  "image": <file>
}
```

## Response Format

All API responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Error Handling

The API uses standard HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Development

### Running Tests
```bash
npm test
```

### Code Formatting
```bash
npm run format
```

### Linting
```bash
npm run lint
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| PORT | Server port | No (default: 5000) |
| MONGODB_URI | MongoDB connection string | Yes |
| JWT_SECRET | Secret key for JWT | Yes |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name | Yes |
| CLOUDINARY_API_KEY | Cloudinary API key | Yes |
| CLOUDINARY_API_SECRET | Cloudinary API secret | Yes |
| NODE_ENV | Environment (development/production) | No |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, email support@example.com or open an issue in the repository.
