# Backend Setup Guide

This guide will help you set up the Store Owner backend API from scratch.

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v16 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **MongoDB** (v5 or higher)
   - **Option 1: Local Installation**
     - Windows: https://www.mongodb.com/try/download/community
     - macOS: `brew install mongodb-community`
     - Linux: Follow official MongoDB installation guide
   
   - **Option 2: MongoDB Atlas (Cloud)**
     - Sign up at: https://www.mongodb.com/cloud/atlas
     - Create a free cluster
     - Get your connection string

3. **Cloudinary Account** (for image uploads)
   - Sign up at: https://cloudinary.com/
   - Get your credentials from the dashboard

## Step-by-Step Setup

### 1. Install Dependencies

Navigate to the backend directory and install all required packages:

```bash
cd backend
npm install
```

This will install:
- Express.js (web framework)
- Mongoose (MongoDB ODM)
- JWT (authentication)
- Multer (file uploads)
- Cloudinary (image hosting)
- Express Validator (input validation)
- And more...

### 2. Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
# Copy the example file
cp .env.example .env
```

Edit the `.env` file with your actual credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/store-owner
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/store-owner

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Important Security Notes:**
- Never commit the `.env` file to version control
- Use a strong, random JWT_SECRET in production
- Keep your Cloudinary credentials private

### 3. Start MongoDB

**Local MongoDB:**
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**MongoDB Atlas:**
- No need to start anything, it's already running in the cloud
- Just make sure your IP is whitelisted in Atlas

### 4. Verify MongoDB Connection

You can verify MongoDB is running:

```bash
# Local MongoDB
mongosh

# Or check if the port is listening
netstat -an | findstr 27017  # Windows
netstat -an | grep 27017     # macOS/Linux
```

### 5. Start the Server

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

You should see:
```
MongoDB Connected: localhost
Server running in development mode on port 5000
```

### 6. Test the API

Open your browser or use a tool like Postman:

```
http://localhost:5000/health
```

You should get:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Testing the API

### Option 1: Using REST Client (VS Code Extension)

1. Install the "REST Client" extension in VS Code
2. Open `api-tests.http`
3. Click "Send Request" above any request

### Option 2: Using Postman

1. Download Postman: https://www.postman.com/downloads/
2. Import the API collection (you can create one from the README examples)
3. Set up environment variables for baseUrl and token

### Option 3: Using cURL

```bash
# Health check
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "phone": "1234567890",
    "password": "password123"
  }'
```

## Common Issues and Solutions

### Issue 1: MongoDB Connection Error

**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solutions:**
- Verify MongoDB is running
- Check if the port 27017 is available
- Verify MONGODB_URI in .env is correct
- For Atlas, check if your IP is whitelisted

### Issue 2: Port Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solutions:**
- Change PORT in .env to a different number (e.g., 5001)
- Or kill the process using port 5000:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # macOS/Linux
  lsof -ti:5000 | xargs kill -9
  ```

### Issue 3: Cloudinary Upload Fails

**Error:** `Cloudinary upload failed`

**Solutions:**
- Verify Cloudinary credentials in .env
- Check if uploads directory exists
- Ensure file size is under 5MB
- Verify internet connection

### Issue 4: JWT Token Invalid

**Error:** `Not authorized to access this route`

**Solutions:**
- Verify JWT_SECRET is set in .env
- Check if token is properly formatted: `Bearer <token>`
- Token might be expired (default: 30 days)
- Re-login to get a new token

## Database Seeding (Optional)

To populate the database with sample data for testing:

```bash
# Create a seed script (coming soon)
npm run seed
```

## API Documentation

Once the server is running, you can access:

- **Health Check**: http://localhost:5000/health
- **API Base URL**: http://localhost:5000/api

See `README.md` for complete API documentation.

## Development Workflow

1. **Make changes** to your code
2. **Server auto-reloads** (if using `npm run dev`)
3. **Test endpoints** using REST Client or Postman
4. **Check logs** in the terminal for errors
5. **Commit changes** to git

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in .env
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start src/server.js --name store-api
   ```
3. Set up a reverse proxy (Nginx/Apache)
4. Enable HTTPS with SSL certificate
5. Use environment variables instead of .env file
6. Set up monitoring and logging

## Next Steps

1. ✅ Set up the backend
2. 📱 Connect your React Native app to the API
3. 🧪 Write tests for your endpoints
4. 📊 Set up monitoring and analytics
5. 🚀 Deploy to production

## Support

If you encounter any issues:

1. Check the console logs for error messages
2. Review this setup guide
3. Check the README.md for API documentation
4. Search for similar issues online
5. Contact support or open an issue

## Useful Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Check for outdated packages
npm outdated

# Update packages
npm update

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

Happy coding! 🚀
