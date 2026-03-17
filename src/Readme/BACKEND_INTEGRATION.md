# Backend Integration Guide - ASP.NET Core WebAPI

This guide explains how to connect your Angular frontend to your ASP.NET Core WebAPI backend.

## 🔗 Configuration Summary

**Backend**: ASP.NET Core WebAPI running on `http://localhost:5214`  
**Frontend**: Angular 17 application running on `http://localhost:4200`  
**API Base URL**: `http://localhost:5214/api`

---

## 📋 Required Backend Configuration

### 1. **Enable CORS in ASP.NET Core**

Your WebAPI **must** enable CORS to allow the Angular app to make HTTP requests.

#### Update `Program.cs`:

```csharp
var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ⭐ ADD CORS POLICY
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        policy =>
        {
            policy.WithOrigins("http://localhost:4200") // Angular dev server
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials(); // Important for JWT authentication
        });
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ⭐ USE CORS - Must be before UseAuthorization
app.UseCors("AllowAngularApp");

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

#### Alternative: For Development Only (Allow All Origins)

```csharp
// ⚠️ Use only for development/testing
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy => policy.AllowAnyOrigin()
                       .AllowAnyMethod()
                       .AllowAnyHeader());
});

// Then use it
app.UseCors("AllowAll");
```

---

## 🎯 API Endpoint Mapping

The Angular app expects these endpoints to be available:

### Authentication Controller (`/api/Auth`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|-------------|----------|-------------|
| POST | `/api/Auth/Register` | `RegisterRequest` | `AuthResponse` | Register new user |
| POST | `/api/Auth/Login` | `LoginRequest` | `AuthResponse` | User login |

#### C# Models:

```csharp
// Request DTOs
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

// Response DTO
public class AuthResponse
{
    public User User { get; set; } = null!;
    public string Token { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string? Token { get; set; } // JWT token
}
```

#### Example Controller:

```csharp
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("Register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        try
        {
            var response = await _authService.RegisterAsync(request);
            return Ok(response);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("Login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        try
        {
            var response = await _authService.LoginAsync(request);
            return Ok(response);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
```

---

### Products Controller (`/api/Products`)

| Method | Endpoint | Query Params | Response | Description |
|--------|----------|-------------|----------|-------------|
| GET | `/api/Products` | - | `Product[]` | Get all products |
| GET | `/api/Products/{id}` | - | `Product` | Get product by ID |
| GET | `/api/Products` | `search`, `category` | `Product[]` | Search/filter products |

#### C# Models:

```csharp
public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string Category { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public int Stock { get; set; }
    public double Rating { get; set; }
}
```

#### Example Controller:

```csharp
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Product>>> GetProducts(
        [FromQuery] string? search, 
        [FromQuery] string? category)
    {
        try
        {
            var products = await _productService.GetProductsAsync(search, category);
            return Ok(products);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Product>> GetProductById(int id)
    {
        try
        {
            var product = await _productService.GetProductByIdAsync(id);
            return Ok(product);
        }
        catch (Exception ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}
```

---

### Orders Controller (`/api/Orders`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|-------------|----------|-------------|
| POST | `/api/Orders/Checkout` | `CheckoutRequest` | `Order` | Place an order |
| GET | `/api/Orders/MyOrders` | - | `Order[]` | Get user's orders |
| GET | `/api/Orders/{id}` | - | `Order` | Get order details |
| PUT | `/api/Orders/{id}/Cancel` | - | `Order` | Cancel an order |

#### C# Models:

```csharp
public class CheckoutRequest
{
    public List<OrderItem> Items { get; set; } = new();
    public ShippingAddress ShippingAddress { get; set; } = null!;
    public string PaymentMethod { get; set; } = string.Empty;
    public CardDetails? CardDetails { get; set; }
    public decimal TotalAmount { get; set; }
}

public class OrderItem
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal Subtotal { get; set; }
}

public class ShippingAddress
{
    public string FullName { get; set; } = string.Empty;
    public string AddressLine1 { get; set; } = string.Empty;
    public string AddressLine2 { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
}

public class CardDetails
{
    public string CardNumber { get; set; } = string.Empty;
    public string ExpiryDate { get; set; } = string.Empty;
    public string Cvv { get; set; } = string.Empty;
}

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public List<OrderItem> Items { get; set; } = new();
    public ShippingAddress ShippingAddress { get; set; } = null!;
    public string PaymentMethod { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Processing, Shipped, Delivered, Cancelled
    public DateTime OrderDate { get; set; }
}
```

#### Example Controller:

```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize] // Require JWT authentication
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpPost("Checkout")]
    public async Task<ActionResult<Order>> Checkout([FromBody] CheckoutRequest request)
    {
        try
        {
            // Get userId from JWT token claims
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var order = await _orderService.CreateOrderAsync(userId, request);
            return Ok(order);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("MyOrders")]
    public async Task<ActionResult<IEnumerable<Order>>> GetMyOrders()
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var orders = await _orderService.GetUserOrdersAsync(userId);
            return Ok(orders);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Order>> GetOrderById(int id)
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var order = await _orderService.GetOrderByIdAsync(id, userId);
            return Ok(order);
        }
        catch (Exception ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpPut("{id}/Cancel")]
    public async Task<ActionResult<Order>> CancelOrder(int id)
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var order = await _orderService.CancelOrderAsync(id, userId);
            return Ok(order);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
```

---

## 🔐 JWT Authentication Setup

The Angular app sends JWT tokens in the `Authorization` header for protected endpoints.

### Configure JWT in Program.cs:

```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? "YourSuperSecretKeyHere_AtLeast32Characters!";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"] ?? "YourIssuer",
        ValidAudience = jwtSettings["Audience"] ?? "YourAudience",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
    };
});

// ... rest of services

var app = builder.Build();

// ... other middleware

app.UseAuthentication(); // ⭐ Must come before UseAuthorization
app.UseAuthorization();

app.MapControllers();
app.Run();
```

### Add to appsettings.json:

```json
{
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyHere_AtLeast32CharactersLong!",
    "Issuer": "ABCShoppingApp",
    "Audience": "ABCShoppingAppUsers",
    "ExpiryMinutes": 60
  }
}
```

### JWT Token Generation in AuthService:

```csharp
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;

public class AuthService : IAuthService
{
    private readonly IConfiguration _configuration;
    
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
            expires: DateTime.UtcNow.AddMinutes(
                int.Parse(jwtSettings["ExpiryMinutes"] ?? "60")
            ),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

---

## 🚀 Running Both Applications

### Step 1: Start the Backend (WebAPI)

```powershell
# Navigate to your WebAPI project directory
cd path\to\your\WebAPIProject

# Run the API
dotnet run

# Or use Visual Studio/Rider: Press F5
```

**Verify**: API should be running at `http://localhost:5214`  
**Test**: Open `http://localhost:5214/swagger/index.html` in browser

### Step 2: Start the Frontend (Angular)

```powershell
# Navigate to your Angular project
cd C:\ts-examples\OnlineShoppingAppAngular_de-dta1-week4-btribhuvansai\OnlineShoppingApp

# Start Angular dev server
ng serve

# Or specify port explicitly
ng serve --port 4200
```

**Verify**: Angular app should be running at `http://localhost:4200`

### Step 3: Test the Connection

1. Open `http://localhost:4200` in your browser
2. Navigate to Register page
3. Register a new user
4. Check browser DevTools Network tab to see API calls

---

## 🔍 Troubleshooting

### Issue 1: CORS Error

**Error**: `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution**:
1. Ensure CORS is configured in `Program.cs` (see above)
2. Verify `app.UseCors()` is called **before** `app.UseAuthorization()`
3. Check Angular origin matches: `http://localhost:4200` (no trailing slash)
4. Restart backend after making CORS changes

### Issue 2: 401 Unauthorized on Protected Endpoints

**Error**: `401 Unauthorized` when accessing orders or checkout

**Solution**:
1. Verify JWT authentication is configured in backend
2. Check token is being sent in Angular HTTP interceptor
3. Ensure `[Authorize]` attribute is on protected controllers
4. Verify token hasn't expired
5. Check token format: `Bearer <token>`

### Issue 3: API Not Found (404)

**Error**: `404 Not Found` on API calls

**Solution**:
1. Verify backend is running on port 5214
2. Check controller route attributes match Angular service endpoints
3. Verify endpoint casing (Pascal case): `/api/Auth/Register` not `/api/auth/register`
4. Test endpoints in Swagger UI first

### Issue 4: Port Already in Use

**Error**: `Port 5214 is already in use`

**Solution**:
```powershell
# Find process using port
netstat -ano | findstr :5214

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change port in launchSettings.json
```

### Issue 5: Environment Configuration Not Working

**Error**: Still pointing to old API URL

**Solution**:
```powershell
# Stop Angular dev server (Ctrl+C)
# Clear cache
npm cache clean --force
# Restart
ng serve
```

---

## 📊 Expected API Response Formats

### Success Response:

```json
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

### Error Response:

```json
{
  "message": "Email already exists"
}
```

Or:

```json
{
  "errors": {
    "Email": ["The Email field is not a valid e-mail address."],
    "Password": ["Password must be at least 8 characters."]
  }
}
```

---

## ✅ Testing Checklist

- [ ] Backend API running on port 5214
- [ ] Swagger UI accessible at `http://localhost:5214/swagger`
- [ ] CORS policy configured and active
- [ ] JWT authentication setup complete
- [ ] Angular app running on port 4200
- [ ] Angular environment points to correct API URL
- [ ] User registration works (test in Angular UI)
- [ ] User login works and stores JWT token
- [ ] Product listing loads from API
- [ ] Protected endpoints require authentication
- [ ] Cart operations work correctly
- [ ] Checkout creates order in database
- [ ] Order history displays user's orders

---

## 📝 Quick Test Using Browser DevTools

1. Open `http://localhost:4200`
2. Press `F12` to open DevTools
3. Go to **Network** tab
4. Register a new user
5. Check for:
   - Request to `http://localhost:5214/api/Auth/Register`
   - Status: `200 OK`
   - Response contains `token`
6. Navigate to Products page
7. Check for:
   - Request to `http://localhost:5214/api/Products`
   - Response is array of products

---

## 🔄 Making Changes to API URL

If you need to change the API URL later:

1. **Development**: Update [src/environments/environment.development.ts](src/environments/environment.development.ts#L3)
2. **Production**: Update [src/environments/environment.ts](src/environments/environment.ts#L3)
3. Restart Angular dev server

---

## 🎯 Next Steps

1. ✅ Configure CORS in your WebAPI `Program.cs`
2. ✅ Verify JWT authentication is set up
3. ✅ Ensure all controller routes match expected endpoints
4. ✅ Start both backend and frontend
5. ✅ Test registration and login first
6. ✅ Test product listing
7. ✅ Test cart and checkout flow
8. ✅ Test order history

---

## 📧 Need Help?

If you encounter issues:
1. Check browser console for errors (F12)
2. Check backend console/logs for API errors
3. Use Swagger UI to test endpoints directly
4. Verify all models match between Angular and C#
5. Check Network tab to see exact API calls being made

---

**Your Angular app is now configured to connect to: `http://localhost:5214/api`**

Start both applications and test the integration! 🚀
