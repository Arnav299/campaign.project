# MongoDB Setup Guide

This project uses MongoDB Atlas as the database backend with custom authentication using JWT tokens.

## Prerequisites

- Node.js 18.18+
- npm or yarn
- MongoDB Atlas account (free)

## Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new project (e.g., "Cohort Campaign")
4. Create a cluster (select the free tier)

## Step 2: Get Your Connection String

1. In MongoDB Atlas, go to **Clusters** → **Connect**
2. Choose **Drivers**
3. Select **Node.js** and version **5.x or later**
4. Copy the connection string
5. Replace `<username>`, `<password>`, and `<database_name>` with your credentials

Example format:
```
mongodb+srv://username:password@cluster0.mongodb.net/cohort-campaign?retryWrites=true&w=majority
```

## Step 3: Set Environment Variables

1. Create a `.env.local` file in your project root
2. Add the following environment variables:

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/cohort-campaign?retryWrites=true&w=majority

# JWT Secret (use a random string, at least 32 characters)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long

# Node Environment
NODE_ENV=development
```

## Step 4: Install Dependencies

```bash
npm install
```

## Step 5: Run the Development Server

```bash
npm run dev
```

The app will run at `http://localhost:3000`

## Authentication Flow

### Sign Up
- User provides email, password, first name, and last name
- Password is hashed using bcrypt
- User is saved to MongoDB
- JWT token is created and sent as HTTP-only cookie
- User is redirected to dashboard

### Login
- User provides email and password
- Password is compared with hashed password in database
- JWT token is created and sent as HTTP-only cookie
- User is redirected to dashboard

### Token Verification
- Token is stored in HTTP-only cookie (secure)
- Token expires after 7 days
- Middleware checks token validity on protected routes

## API Endpoints

### Authentication Endpoints

- **POST** `/api/auth/signup` - Create new user account
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }
  ```

- **POST** `/api/auth/login` - Login existing user
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

- **POST** `/api/auth/logout` - Logout current user

## Database Models

### User Model
- `email` (unique, required)
- `password` (hashed, required)
- `firstName` (optional)
- `lastName` (optional)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### Campaign Model
- `userId` (reference to User)
- `name` (required)
- `description`
- `cohortId` (reference to Cohort)
- `status` (active, paused, completed, draft)
- `budget`, `spent`, `ctr`, `conversions`, `impressions`, `clicks`
- `performance` (high, medium, low)
- `startDate`, `endDate`
- `createdAt`, `updatedAt`

### Cohort Model
- `userId` (reference to User)
- `name` (required)
- `description`
- `filters` (array of filter objects)
- `customColumns` (flexible schema)
- `size` (number of users in cohort)
- `createdAt`, `updatedAt`

## Security Notes

1. **Password Hashing**: Passwords are hashed using bcrypt with 10 salt rounds
2. **JWT Secret**: Keep your JWT_SECRET secure and change it in production
3. **HTTP-Only Cookies**: Auth tokens are stored in HTTP-only cookies (not accessible via JavaScript)
4. **HTTPS**: In production, always use HTTPS
5. **Environment Variables**: Never commit `.env.local` to version control

## Troubleshooting

### Connection Error: "Failed to connect to MongoDB"
- Check your MongoDB Atlas IP whitelist
- Verify MONGODB_URI is correct
- Ensure MongoDB Atlas cluster is running

### "Invalid email or password" on login
- Email might not exist
- Password might be incorrect
- User might not be confirmed

### JWT Token Issues
- Clear browser cookies
- Restart the development server
- Check JWT_SECRET is set correctly

## Next Steps

1. Create API endpoints for campaigns, cohorts, and analytics
2. Add authentication middleware for protected routes
3. Implement database queries for campaigns and cohorts
4. Add performance tracking and analytics

## Useful Links

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [bcrypt Documentation](https://www.npmjs.com/package/bcrypt)
- [JSON Web Tokens](https://jwt.io/)
