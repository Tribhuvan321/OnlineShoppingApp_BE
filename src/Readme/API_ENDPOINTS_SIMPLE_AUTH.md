# API Endpoints - Simple Form Authentication

**Backend Base URL**: `http://localhost:5214/api`  
**Frontend URL**: `http://localhost:4200`  
**Authentication**: Simple form-based (no JWT tokens)

---

## 🎯 Authentication Endpoints (`/api/Auth`)

### Register New User
```
POST /api/Auth/Register
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "phone": "1234567890",
  "address": "123 Main St"
}

Response (200 OK):
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St"
  },
  "message": "User registered successfully"
}

// NO TOKEN IN RESPONSE
```

### Login User
```
POST /api/Auth/Login
Content-Type: application/json

Request Body:
{
  "email": "john@example.com",
  "password": "Password123!"
}

Response (200 OK):
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St"
  },
  "message": "Login successful"
}

// NO TOKEN IN RESPONSE
```

**Error Response (400 Bad Request):**
```json
{
  "message": "Invalid email or password"
}
```

---

## 📦 Product Endpoints (`/api/Products`)

### Get All Products
```
GET /api/Products

Response (200 OK):
[
  {
    "id": 1,
    "name": "Product Name",
    "description": "Product description",
    "price": 99.99,
    "category": "Electronics",
    "imageUrl": "https://via.placeholder.com/300",
    "stock": 50,
    "rating": 4.5
  },
  ...
]
```

### Get Product by ID
```
GET /api/Products/{id}

Example: GET /api/Products/1

Response (200 OK):
{
  "id": 1,
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "category": "Electronics",
  "imageUrl": "https://via.placeholder.com/300",
  "stock": 50,
  "rating": 4.5
}
```

### Search/Filter Products
```
GET /api/Products?search={searchTerm}&category={category}

Examples:
- GET /api/Products?search=laptop
- GET /api/Products?category=Electronics
- GET /api/Products?search=laptop&category=Electronics

Response (200 OK):
[
  { ...product data... },
  ...
]
```

---

## 🛒 Order Endpoints (`/api/Orders`)

**Authentication:** These endpoints require the user to be authenticated.

### Option A: Session-Based (Recommended)
If using sessions, userId comes from `HttpContext.Session`

### Option B: Send UserId in Request
If not using sessions, include userId in request body/params

---

### Place Order (Checkout)

**Option A: Session-Based**
```
POST /api/Orders/Checkout
Content-Type: application/json
Cookie: .AspNetCore.Session={session-id}  // Sent automatically by browser

Request Body:
{
  "items": [
    {
      "productId": 1,
      "productName": "Product Name",
      "quantity": 2,
      "price": 99.99,
      "subtotal": 199.98
    }
  ],
  "shippingAddress": {
    "fullName": "John Doe",
    "addressLine1": "123 Main St",
    "addressLine2": "Apt 4B",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "phone": "1234567890"
  },
  "paymentMethod": "CreditCard",
  "cardDetails": {
    "cardNumber": "1234567890123456",
    "expiryDate": "12/25",
    "cvv": "123"
  },
  "totalAmount": 199.98
}
```

**Option B: With UserId**
```
POST /api/Orders/Checkout
Content-Type: application/json

Request Body:
{
  "userId": 1,  // ⭐ Include userId from logged in user
  "items": [...],
  "shippingAddress": {...},
  "paymentMethod": "CreditCard",
  "cardDetails": {...},
  "totalAmount": 199.98
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "userId": 1,
  "items": [...],
  "shippingAddress": {...},
  "paymentMethod": "CreditCard",
  "totalAmount": 199.98,
  "status": "Pending",
  "orderDate": "2026-02-11T10:30:00Z"
}
```

---

### Get My Orders

**Option A: Session-Based**
```
GET /api/Orders/MyOrders
Cookie: .AspNetCore.Session={session-id}

Response (200 OK):
[
  {
    "id": 1,
    "userId": 1,
    "items": [...],
    "shippingAddress": {...},
    "paymentMethod": "CreditCard",
    "totalAmount": 199.98,
    "status": "Pending",
    "orderDate": "2026-02-11T10:30:00Z"
  },
  ...
]
```

**Option B: With UserId**
```
GET /api/Orders/MyOrders?userId=1

Response (200 OK):
[
  { ...order data... },
  ...
]
```

---

### Get Order by ID

**Option A: Session-Based**
```
GET /api/Orders/{id}
Cookie: .AspNetCore.Session={session-id}

Example: GET /api/Orders/1

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  "items": [...],
  ...
}
```

**Option B: With UserId**
```
GET /api/Orders/{id}?userId=1

Example: GET /api/Orders/1?userId=1

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  ...
}
```

---

### Cancel Order

**Option A: Session-Based**
```
PUT /api/Orders/{id}/Cancel
Cookie: .AspNetCore.Session={session-id}

Example: PUT /api/Orders/1/Cancel

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  "items": [...],
  "status": "Cancelled",  // ⭐ Status updated
  ...
}
```

**Option B: With UserId**
```
PUT /api/Orders/{id}/Cancel?userId=1

Example: PUT /api/Orders/1/Cancel?userId=1

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  "status": "Cancelled",
  ...
}
```

---

## 🔐 Authentication Comparison

### What's Different Without JWT?

| Aspect | JWT | Simple Form Auth |
|--------|-----|------------------|
| **Login Response** | Returns token | Returns user only |
| **Auth Header** | `Authorization: Bearer {token}` | None |
| **Credentials** | Token in header | Session cookie OR userId in params |
| **Storage** | Token in localStorage | User in localStorage, session in cookies |
| **Protected Endpoints** | Validate JWT | Check session OR accept userId |

---

## 🛠️ Testing with Postman/Thunder Client

### 1. Register User
```
POST http://localhost:5214/api/Auth/Register
Content-Type: application/json

Body:
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test123!",
  "phone": "1234567890",
  "address": "123 Test St"
}

✅ Success: 200 OK with user object (no token)
```

### 2. Login User
```
POST http://localhost:5214/api/Auth/Login
Content-Type: application/json

Body:
{
  "email": "test@example.com",
  "password": "Test123!"
}

✅ Success: 200 OK with user object
📝 Note: If using sessions, copy cookie from response
```

### 3. Test Protected Endpoint

**If Using Sessions:**
```
GET http://localhost:5214/api/Orders/MyOrders
Cookie: .AspNetCore.Session={cookie-from-login}

✅ Success: 200 OK with orders array
```

**If Using UserId:**
```
GET http://localhost:5214/api/Orders/MyOrders?userId=1

✅ Success: 200 OK with orders array
```

---

## 📝 C# Backend Models

### Request Models
```csharp
public class RegisterRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
}

public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
```

### Response Models
```csharp
public class AuthResponse
{
    public User User { get; set; } = null!;
    public string Message { get; set; } = string.Empty;
    // NO Token property
}

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    // NEVER include Password or PasswordHash in responses
}
```

---

## ⚠️ Important Notes

1. **Passwords**: Backend must hash passwords (use BCrypt)
2. **NO Token**: AuthResponse does NOT include token field
3. **CORS**: Must enable `AllowCredentials()` for session cookies
4. **Protected Routes**: Either use sessions OR send userId in requests
5. **Security**: Don't send plain text passwords anywhere except register/login

---

## ✅ Quick Test Checklist

- [ ] Can register user in Swagger
- [ ] Response includes user object (no token)
- [ ] Can login user in Swagger
- [ ] Password is hashed in database
- [ ] Can register from Angular UI
- [ ] Can login from Angular UI
- [ ] User data stored in localStorage
- [ ] Can get products list
- [ ] Can checkout order
- [ ] Can view order history

---

## 🔄 Frontend Behavior

### What Angular Does:

1. **Register/Login** → Calls API, receives user object
2. **Store User** → Saves user to localStorage (no token)
3. **HTTP Interceptor** → Adds `withCredentials: true` to all requests
4. **Protected Routes** → Frontend guards check if user in localStorage
5. **API Calls** → Browser automatically sends session cookies (if using sessions)

### What Angular Does NOT Do:

- ❌ Does NOT send `Authorization` header
- ❌ Does NOT store/send JWT token
- ❌ Does NOT add bearer token to requests

---

**For backend setup instructions, see [SIMPLE_AUTH_INTEGRATION.md](SIMPLE_AUTH_INTEGRATION.md)**
