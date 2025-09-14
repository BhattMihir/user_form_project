# User Form Backend API

A comprehensive backend application built with Node.js, Express.js, MongoDB, and JWT authentication. This API provides user registration, OTP-based login, password reset functionality, and form data management with search capabilities.

## Features

### Authentication
- User registration with email, name, password, and role (USER/ADMIN)
- OTP-based login system
- Forgot and reset password functionality
- JWT token-based authentication
- Role-based access control

### Form Management
- Create, read, update, and delete form data
- Text-based search across all form fields
- Date range filtering
- Pagination support
- Form statistics for admins

### Security
- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- Input validation
- CORS protection
- Helmet security headers

## API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/register` | Register a new user | Public |
| POST | `/login` | Login with email/password (sends OTP) | Public |
| POST | `/verify-otp` | Verify OTP to complete login | Public |
| GET | `/me` | Get current user profile | Private |
| POST | `/forgot-password` | Send password reset email | Public |
| PUT | `/reset-password/:token` | Reset password with token | Public |

### Form Routes (`/api/forms`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/` | Get all forms (with search/filter) | Private |
| POST | `/` | Create new form | Private |
| GET | `/:id` | Get single form | Private |
| PUT | `/:id` | Update form | Private |
| DELETE | `/:id` | Delete form | Private |
| GET | `/stats` | Get form statistics | Private |

### Query Parameters for Forms

- `page`: Page number for pagination (default: 1)
- `limit`: Number of items per page (default: 10)
- `search`: Text search across all form fields
- `startDate`: Filter forms created after this date (ISO format)
- `endDate`: Filter forms created before this date (ISO format)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd user-form-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `config.env` and update the values:
   ```bash
   cp config.env .env
   ```
   - Update the following variables:
     - `MONGODB_URI`: Your MongoDB connection string
     - `JWT_SECRET`: A secure secret key for JWT tokens
     - `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASS`: Email configuration for OTP and password reset

4. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/user-form-db`

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/user-form-db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Email Configuration (for OTP and password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# OTP Configuration
OTP_EXPIRE_MINUTES=10
```

## API Usage Examples

### User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "USER"
  }'
```

### User Login
```bash
# Step 1: Login (sends OTP)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Step 2: Verify OTP
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "123456"
  }'
```

### Create Form
```bash
curl -X POST http://localhost:5000/api/forms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "firstName": "Jane",
    "lastName": "Smith",
    "emailAddress": "jane@example.com",
    "jobTitle": "Software Engineer",
    "location": "New York",
    "phoneNumber": "+1234567890",
    "companyName": "Tech Corp",
    "companyLocation": "New York",
    "companyIndustry": "Technology",
    "companySize": "100-500"
  }'
```

### Search Forms
```bash
# Text search
curl "http://localhost:5000/api/forms?search=engineer" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Date filter
curl "http://localhost:5000/api/forms?startDate=2024-01-01&endDate=2024-12-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Combined search with pagination
curl "http://localhost:5000/api/forms?search=tech&page=1&limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Database Schema

### User Model
```javascript
{
  name: String (required, max 50 chars),
  email: String (required, unique, valid email),
  password: String (required, min 6 chars, hashed),
  role: String (enum: ['USER', 'ADMIN'], default: 'USER'),
  isEmailVerified: Boolean (default: false),
  otp: String (temporary, for login),
  otpExpire: Date (temporary, for login),
  resetPasswordToken: String (temporary, for password reset),
  resetPasswordExpire: Date (temporary, for password reset),
  createdAt: Date,
  updatedAt: Date
}
```

### Form Model
```javascript
{
  firstName: String (required, max 50 chars),
  lastName: String (required, max 50 chars),
  emailAddress: String (required, valid email),
  jobTitle: String (required, max 100 chars),
  location: String (required, max 100 chars),
  phoneNumber: String (required, max 20 chars),
  companyName: String (required, max 100 chars),
  companyLocation: String (required, max 100 chars),
  companyIndustry: String (required, max 100 chars),
  companySize: String (required, max 50 chars),
  createdBy: ObjectId (ref: User, required),
  createdAt: Date,
  updatedAt: Date
}
```

## Security Features

- **Password Hashing**: Uses bcrypt for secure password storage
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevents abuse with request rate limiting
- **Input Validation**: Comprehensive validation using express-validator
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for protection against common vulnerabilities
- **OTP System**: Time-limited OTP for secure login
- **Role-based Access**: Different permissions for USER and ADMIN roles

## Error Handling

The API returns consistent error responses:

```javascript
{
  "success": false,
  "message": "Error description",
  "errors": [] // Validation errors (if any)
}
```

## Development

- **Nodemon**: Auto-restart server during development
- **Environment Variables**: Separate configuration for different environments
- **Error Logging**: Comprehensive error logging and handling
- **Database Indexing**: Optimized database queries with proper indexing

## Production Considerations

1. **Environment Variables**: Use secure, environment-specific configuration
2. **Database**: Use MongoDB Atlas or a production MongoDB instance
3. **Email Service**: Configure a reliable email service (SendGrid, AWS SES, etc.)
4. **Monitoring**: Implement logging and monitoring solutions
5. **SSL/TLS**: Use HTTPS in production
6. **Backup**: Implement database backup strategies

## License

This project is licensed under the ISC License.
