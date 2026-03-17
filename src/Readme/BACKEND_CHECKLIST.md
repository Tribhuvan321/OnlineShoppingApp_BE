# Backend Controller Checklist

Use this checklist to ensure your ASP.NET Core WebAPI has all required controllers and endpoints.

---

## ✅ Step-by-Step Setup Guide

### 1. CORS Configuration (CRITICAL!)

```csharp
// In Program.cs - Add this BEFORE var app = builder.Build();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        policy => policy.WithOrigins("http://localhost:4200")
                       .AllowAnyHeader()
                       .AllowAnyMethod()
                       .AllowCredentials());
});

// In Program.cs - Add this AFTER var app = builder.Build(); and BEFORE app.UseAuthorization();
app.UseCors("AllowAngularApp");
```

✅ **Verification**: Start both apps and check browser console for CORS errors

---

### 2. Authentication Controller

**File**: `Controllers/AuthController.cs`

```csharp
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    // ✅ [HttpPost("Register")]
    // ✅ [HttpPost("Login")]
}
```

**Required Endpoints**:
- ✅ `POST /api/Auth/Register`
- ✅ `POST /api/Auth/Login`

**Required Response Format**:
```csharp
public class AuthResponse
{
    public User User { get; set; }
    public string Token { get; set; }  // JWT token
    public string Message { get; set; }
}
```

**Test in Swagger**:
1. Register a user → Should return 200 with token
2. Login with same user → Should return 200 with token

---

### 3. Products Controller

**File**: `Controllers/ProductsController.cs`

```csharp
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    // ✅ [HttpGet]
    // ✅ [HttpGet("{id}")]
}
```

**Required Endpoints**:
- ✅ `GET /api/Products` (supports ?search= and ?category= query params)
- ✅ `GET /api/Products/{id}`

**Required Response Format**:
```csharp
public class Product
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public decimal Price { get; set; }
    public string Category { get; set; }
    public string ImageUrl { get; set; }
    public int Stock { get; set; }
    public double Rating { get; set; }
}
```

**Test in Swagger**:
1. GET /api/Products → Should return array of products
2. GET /api/Products/1 → Should return single product
3. GET /api/Products?search=laptop → Should filter products

---

### 4. Orders Controller (Requires JWT Auth)

**File**: `Controllers/OrdersController.cs`

```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]  // ⚠️ IMPORTANT: Requires JWT authentication
public class OrdersController : ControllerBase
{
    // ✅ [HttpPost("Checkout")]
    // ✅ [HttpGet("MyOrders")]
    // ✅ [HttpGet("{id}")]
    // ✅ [HttpPut("{id}/Cancel")]
}
```

**Required Endpoints**:
- ✅ `POST /api/Orders/Checkout` [Authorize]
- ✅ `GET /api/Orders/MyOrders` [Authorize]
- ✅ `GET /api/Orders/{id}` [Authorize]
- ✅ `PUT /api/Orders/{id}/Cancel` [Authorize]

**Required Models**:
```csharp
public class CheckoutRequest
{
    public List<OrderItem> Items { get; set; }
    public ShippingAddress ShippingAddress { get; set; }
    public string PaymentMethod { get; set; }  // "CreditCard" or "COD"
    public CardDetails? CardDetails { get; set; }
    public decimal TotalAmount { get; set; }
}

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public List<OrderItem> Items { get; set; }
    public ShippingAddress ShippingAddress { get; set; }
    public string PaymentMethod { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; }  // "Pending", "Processing", "Shipped", "Delivered", "Cancelled"
    public DateTime OrderDate { get; set; }
}
```

**Extracting User ID from JWT**:
```csharp
var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
```

**Test in Swagger**:
1. Login and copy JWT token
2. Click "Authorize" button in Swagger
3. Enter: `Bearer {paste-token-here}`
4. Test POST /api/Orders/Checkout
5. Test GET /api/Orders/MyOrders

---

## 🔐 JWT Authentication Setup

### Step 1: Add NuGet Packages

```powershell
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package System.IdentityModel.Tokens.Jwt
```

### Step 2: Configure in Program.cs

```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// JWT Configuration
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(secretKey)
            )
        };
    });

// ... other services

var app = builder.Build();

// ... other middleware

app.UseAuthentication();  // ⚠️ Must come BEFORE UseAuthorization
app.UseAuthorization();

app.MapControllers();
app.Run();
```

### Step 3: Add to appsettings.json

```json
{
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyHere_MustBeAtLeast32CharactersLong!",
    "Issuer": "ABCShoppingApp",
    "Audience": "ABCShoppingAppUsers",
    "ExpiryMinutes": 60
  }
}
```

### Step 4: Generate Token in AuthService

```csharp
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;

public string GenerateJwtToken(User user)
{
    var jwtSettings = _configuration.GetSection("JwtSettings");
    var secretKey = jwtSettings["SecretKey"];
    var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
    var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.Name),
        new Claim(ClaimTypes.Email, user.Email)
    };

    var token = new JwtSecurityToken(
        issuer: jwtSettings["Issuer"],
        audience: jwtSettings["Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpiryMinutes"])),
        signingCredentials: credentials
    );

    return new JwtSecurityTokenHandler().WriteToken(token);
}
```

---

## 📋 Complete Checklist

### Configuration
- [ ] CORS enabled in Program.cs with Angular origin
- [ ] CORS middleware called before UseAuthorization
- [ ] JWT authentication configured
- [ ] JwtSettings in appsettings.json
- [ ] UseAuthentication called before UseAuthorization

### Controllers
- [ ] AuthController with Register and Login endpoints
- [ ] ProductsController with Get and Search endpoints
- [ ] OrdersController with Checkout, MyOrders, GetById, and Cancel endpoints
- [ ] [Authorize] attribute on OrdersController

### Models/DTOs
- [ ] RegisterRequest class
- [ ] LoginRequest class
- [ ] AuthResponse class (with User and Token)
- [ ] User class (with Id, Name, Email, Phone, Address)
- [ ] Product class (with all required fields)
- [ ] CheckoutRequest class
- [ ] Order class
- [ ] OrderItem class
- [ ] ShippingAddress class
- [ ] CardDetails class

### Database
- [ ] Users table with hashed passwords
- [ ] Products table with sample data
- [ ] Orders table
- [ ] OrderItems table (for order line items)
- [ ] Proper foreign key relationships

### Security
- [ ] Passwords hashed (using BCrypt or similar)
- [ ] JWT tokens generated on login/register
- [ ] Protected endpoints require [Authorize]
- [ ] User ID extracted from JWT claims
- [ ] HTTPS in production

### Testing
- [ ] Can register new user via Swagger
- [ ] Can login and receive JWT token
- [ ] Can get products list
- [ ] Can search/filter products
- [ ] Can checkout with valid token
- [ ] Can get my orders with valid token
- [ ] Can cancel order with valid token
- [ ] 401 error when accessing protected endpoints without token

---

## 🧪 Testing Order

1. **Start Backend**
   ```powershell
   dotnet run
   ```
   Check: `http://localhost:5214/swagger`

2. **Test Registration**
   - POST /api/Auth/Register
   - Verify 200 response with token

3. **Test Login**
   - POST /api/Auth/Login
   - Verify 200 response with token

4. **Test Products**
   - GET /api/Products
   - Verify products array returned

5. **Authorize in Swagger**
   - Click "Authorize" button
   - Enter: `Bearer {token-from-login}`

6. **Test Checkout**
   - POST /api/Orders/Checkout
   - Verify order created

7. **Test Order History**
   - GET /api/Orders/MyOrders
   - Verify order appears in list

8. **Start Angular Frontend**
   ```powershell
   ng serve
   ```
   Open `http://localhost:4200`

9. **Test Full Flow**
   - Register user in Angular UI
   - Browse products
   - Add to cart
   - Checkout
   - View order history

---

## ⚠️ Common Issues

### Issue: CORS Error
**Fix**: Ensure app.UseCors() is called BEFORE app.UseAuthorization()

### Issue: 401 on Orders Endpoints
**Fix**: 
1. Verify JWT authentication is configured
2. Check [Authorize] attribute is on controller
3. Ensure token is valid and not expired

### Issue: Endpoint Not Found
**Fix**: 
1. Check controller route: `[Route("api/[controller]")]`
2. Verify method route matches Angular service
3. Check endpoint casing (Pascal case)

### Issue: Can't Extract User ID
**Fix**: 
```csharp
// Ensure these claims are added when generating token
new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
```

---

## 🚀 Quick Start Commands

```powershell
# Backend
cd path\to\WebAPIProject
dotnet run

# Frontend (new terminal)
cd C:\ts-examples\OnlineShoppingAppAngular_de-dta1-week4-btribhuvansai\OnlineShoppingApp
ng serve
```

**Backend**: http://localhost:5214  
**Frontend**: http://localhost:4200  
**Swagger**: http://localhost:5214/swagger

---

## ✅ When Everything Works

You should see:
- ✅ No CORS errors in browser console
- ✅ Successful API calls in Network tab
- ✅ Products loading on Products page
- ✅ Can register and login
- ✅ Can add items to cart
- ✅ Can complete checkout
- ✅ Can view order history

---

**Follow this checklist to ensure your backend is properly configured!** 🎯
