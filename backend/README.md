# HappyV Backend API

A robust Express.js backend API for the HappyV application with authentication, user management, and data handling capabilities.

## Features

- 🔐 JWT-based authentication
- 👥 User management with role-based access control
- 🛡️ Security middleware (Helmet, CORS, Rate limiting)
- 📊 Database integration with SQL Server
- 🔍 Input validation and sanitization
- 📝 Comprehensive logging
- 🚀 Production-ready setup

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Microsoft SQL Server
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: Helmet, CORS, bcryptjs
- **Development**: Nodemon

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- SQL Server instance
- npm or yarn package manager

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your database credentials and settings:
```env
PORT=5000
NODE_ENV=development

DB_SERVER=127.0.0.1
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_PORT=1433

JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

FRONTEND_URL=http://localhost:3000
```

5. Set up the database schema:
   - Connect to your SQL Server instance
   - Run the SQL script in `src/database/schema.sql`

6. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register a new user
- `POST /login` - User login
- `GET /profile` - Get current user profile (requires auth)
- `POST /refresh` - Refresh JWT token (requires auth)

### Users (`/api/users`)
- `GET /` - Get all users (admin only)
- `GET /:id` - Get user by ID
- `PUT /:id` - Update user
- `DELETE /:id` - Delete user (admin only)
- `PUT /:id/password` - Change password

### Data (`/api/data`)
- `GET /purchased-orders` - Get purchased orders with pagination
- `GET /purchased-orders/all` - Get all purchased orders
- `GET /purchased-orders/:id` - Get specific order
- `POST /purchased-orders` - Create new order
- `PUT /purchased-orders/:id` - Update order
- `DELETE /purchased-orders/:id` - Delete order
- `POST /query` - Execute custom SELECT queries (admin only)

### Health Check
- `GET /health` - Server health status

## Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Default Admin Account
- Email: `admin@happyv.com`
- Password: `admin123`

**⚠️ Important: Change the default admin password in production!**

## Security Features

- **Helmet**: Sets various HTTP headers for security
- **CORS**: Configurable cross-origin resource sharing
- **Rate Limiting**: Prevents abuse with request limiting
- **Input Validation**: Validates and sanitizes all inputs
- **Password Hashing**: Uses bcrypt for secure password storage
- **JWT Tokens**: Secure authentication with configurable expiration

## Database Schema

The application includes the following main tables:
- `users` - User accounts and authentication
- `purchased_orders` - Order management
- `user_sessions` - Session tracking (optional)
- `audit_logs` - Action auditing

See `src/database/schema.sql` for the complete schema.

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests (placeholder)

### Project Structure
```
backend/
├── src/
│   ├── config/
│   │   └── database.js       # Database configuration
│   ├── middleware/
│   │   ├── auth.js          # Authentication middleware
│   │   └── validation.js    # Input validation
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── users.js         # User management routes
│   │   └── data.js          # Data handling routes
│   ├── database/
│   │   └── schema.sql       # Database schema
│   └── index.js             # Main server file
├── .env.example             # Environment variables template
├── package.json
└── README.md
```

## Error Handling

The API includes comprehensive error handling:
- Input validation errors (400)
- Authentication errors (401)
- Authorization errors (403)
- Not found errors (404)
- Server errors (500)

All errors return JSON responses with descriptive messages.

## Logging

The application uses Morgan for HTTP request logging in development and production environments.

## Contributing

1. Follow the existing code style
2. Add appropriate error handling
3. Include input validation for new endpoints
4. Update this README for new features

## License

ISC