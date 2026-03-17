# API Endpoints Quick Reference

**Backend Base URL**: `http://localhost:5214/api`  
**Frontend URL**: `http://localhost:4200`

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
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "User registered successfully"
}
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
    "address": "123 Main St",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Login successful"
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
  {
    "id": 1,
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 999.99,
    "category": "Electronics",
    "imageUrl": "https://via.placeholder.com/300",
    "stock": 25,
    "rating": 4.8
  },
  ...
]
```

---

## 🛒 Order Endpoints (`/api/Orders`)

**Note**: All order endpoints require JWT authentication (`Authorization: Bearer {token}`)

### Place Order (Checkout)
```
POST /api/Orders/Checkout
Authorization: Bearer {token}
Content-Type: application/json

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

Response (200 OK):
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

### Get My Orders
```
GET /api/Orders/MyOrders
Authorization: Bearer {token}

Response (200 OK):
[
  {
    "id": 1,
    "userId": 1,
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
    "totalAmount": 199.98,
    "status": "Pending",
    "orderDate": "2026-02-11T10:30:00Z"
  },
  ...
]
```

### Get Order by ID
```
GET /api/Orders/{id}
Authorization: Bearer {token}

Example: GET /api/Orders/1

Response (200 OK):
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

### Cancel Order
```
PUT /api/Orders/{id}/Cancel
Authorization: Bearer {token}

Example: PUT /api/Orders/1/Cancel

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  "items": [...],
  "shippingAddress": {...},
  "paymentMethod": "CreditCard",
  "totalAmount": 199.98,
  "status": "Cancelled",
  "orderDate": "2026-02-11T10:30:00Z"
}
```

---

## 🔐 JWT Token Format

### In HTTP Headers:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IkpvaG4gRG9lIiwiZW1haWwiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

### Token Claims Expected:
- `sub` or `nameid`: User ID
- `name`: User name
- `email`: User email

---

## 🛠️ Testing with Postman/Thunder Client

### 1. Register User
```
POST http://localhost:5214/api/Auth/Register
Body: { "name": "Test User", "email": "test@example.com", "password": "Test123!", "phone": "1234567890", "address": "123 Test St" }
```

### 2. Login and Copy Token
```
POST http://localhost:5214/api/Auth/Login
Body: { "email": "test@example.com", "password": "Test123!" }
Copy the "token" from response
```

### 3. Test Protected Endpoint
```
GET http://localhost:5214/api/Orders/MyOrders
Headers: { "Authorization": "Bearer {paste-token-here}" }
```

---

## 📝 Payment Method Values

- `CreditCard` - Credit card payment (requires cardDetails)
- `COD` - Cash on delivery (no cardDetails required)

---

## 📊 Order Status Values

- `Pending` - Order placed, awaiting processing
- `Processing` - Order being prepared
- `Shipped` - Order shipped to customer
- `Delivered` - Order delivered successfully
- `Cancelled` - Order cancelled by user

---

## ⚠️ Important Notes

1. **All passwords** should be hashed using bcrypt or similar before storing
2. **CardDetails** should be encrypted or use payment gateway tokens
3. **JWT tokens** expire after 60 minutes (configurable)
4. **CORS must be enabled** for Angular app origin
5. **Endpoint casing** must match exactly (Pascal case)

---

## 🧪 Quick Test Sequence

1. **Register** → Copy token
2. **Login** → Verify token matches
3. **Get Products** → See product list  
4. **Checkout** (with token) → Create order
5. **Get My Orders** (with token) → See order history
6. **Cancel Order** (with token) → Update order status

---

**Save this file for quick reference when testing your API!** 🚀
