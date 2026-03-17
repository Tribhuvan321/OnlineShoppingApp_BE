# 🎯 Simple Form-Based Authentication - Quick Reference

Your Angular app is configured for **simple form-based authentication** (no JWT tokens).

---

## ✅ What Changed from JWT Setup

### Angular Frontend (Already Updated):

1. **AuthResponse.token** → Now **optional** (not required)
2. **Auth Service** → Stores user WITHOUT token
3. **HTTP Interceptor** → Sends `withCredentials: true` (no Authorization header)
4. **All requests** → Automatic cookie handling

### Your Backend Should:

1. **Hash passwords** (use BCrypt, not plain text)
2. **Return user object** (NO token in AuthResponse)
3. **Enable CORS with `AllowCredentials()`** (for cookies)
4. **Optional:** Use sessions for protected endpoints

---

## 🔧 Minimal Backend Setup

### 1. CORS Configuration (Program.cs) - REQUIRED

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        policy => policy.WithOrigins("http://localhost:4200")
                       .AllowAnyHeader()
                       .AllowAnyMethod()
                       .AllowCredentials());  // ⚠️ REQUIRED
});

var app = builder.Build();
app.UseCors("AllowAngularApp");  // BEFORE UseAuthorization
```

### 2. AuthController Example

```csharp
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    [HttpPost("Register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
    {
        // Hash password with BCrypt
        var passwordHash = BCrypt.HashPassword(request.Password);
        
        // Save user to database
        var user = new User
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = passwordHash,
            Phone = request.Phone,
            Address = request.Address
        };
        
        // Return user (NO TOKEN)
        return Ok(new AuthResponse
        {
            User = user,
            Message = "Registration successful"
        });
    }
    
    [HttpPost("Login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var user = await FindUserByEmail(request.Email);
        
        // Verify password with BCrypt
        if (user == null || !BCrypt.Verify(request.Password, user.PasswordHash))
            return BadRequest(new { message = "Invalid credentials" });
        
        // Return user (NO TOKEN)
        return Ok(new AuthResponse
        {
            User = user,
            Message = "Login successful"
        });
    }
}
```

### 3. Response Model

```csharp
public class AuthResponse
{
    public User User { get; set; } = null!;
    public string Message { get; set; } = string.Empty;
    // NO Token property!
}
```

---

## 🔐 Protected Endpoints - Two Options

### Option A: Session-Based (Recommended)

**Setup:**
```csharp
// Program.cs
builder.Services.AddSession();

var app = builder.Build();
app.UseCors("AllowAngularApp");
app.UseSession();  // Add session middleware
```

**Login Method:**
```csharp
[HttpPost("Login")]
public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
{
    var user = await ValidateAndGetUser(request);
    
    // Store user ID in session
    HttpContext.Session.SetInt32("UserId", user.Id);
    
    return Ok(new AuthResponse { User = user, Message = "Success" });
}
```

**Protected Endpoint:**
```csharp
[HttpGet("MyOrders")]
public async Task<ActionResult<IEnumerable<Order>>> GetMyOrders()
{
    var userId = HttpContext.Session.GetInt32("UserId");
    if (userId == null) return Unauthorized();
    
    var orders = await GetOrdersForUser(userId.Value);
    return Ok(orders);
}
```

### Option B: Send UserId in Requests (Simple but less secure)

**Protected Endpoint:**
```csharp
[HttpGet("MyOrders")]
public async Task<ActionResult<IEnumerable<Order>>> GetMyOrders([FromQuery] int userId)
{
    if (userId <= 0) return BadRequest();
    
    var orders = await GetOrdersForUser(userId);
    return Ok(orders);
}
```

Angular would send: `GET /api/Orders/MyOrders?userId=1`

---

## 🧪 Testing

### 1. Test Backend First (Swagger)

```
1. Start backend: dotnet run
2. Open: http://localhost:5214/swagger
3. POST /api/Auth/Register → Should return user (no token)
4. POST /api/Auth/Login → Should return user (no token)
5. ✅ Verify password is hashed in database
```

### 2. Test Angular Integration

```
1. Start Angular: ng serve
2. Open: http://localhost:4200
3. Register new user
4. Check DevTools Network tab:
   - Request to http://localhost:5214/api/Auth/Register
   - Status: 200 OK
   - Response: { "user": {...}, "message": "..." }
   - NO "token" field in response
5. Check Application tab → Local Storage:
   - "currentUser" stored (no token property)
```

---

## 📚 Documentation

**Read These (in order):**

1. ⭐ **[SIMPLE_AUTH_INTEGRATION.md](SIMPLE_AUTH_INTEGRATION.md)** - Complete setup guide
2. ⭐ **[API_ENDPOINTS_SIMPLE_AUTH.md](API_ENDPOINTS_SIMPLE_AUTH.md)** - API reference
3. **[INTEGRATION_SUMMARY.md](INTEGRATION_SUMMARY.md)** - Overview

**Ignore These (JWT-specific):**
- ~~BACKEND_INTEGRATION.md~~ - JWT setup (not your approach)
- ~~API_ENDPOINTS.md~~ - JWT endpoints (not your approach)

---

## ⚠️ Critical Requirements

**Backend Must Have:**
- ✅ CORS with `AllowCredentials()`
- ✅ Password hashing (BCrypt)
- ✅ AuthResponse WITHOUT token
- ✅ AuthController with Register/Login
- ✅ ProductsController
- ✅ OrdersController

**Backend Must NOT Have:**
- ❌ JWT token generation
- ❌ Token in AuthResponse
- ❌ `[Authorize]` with JWT validation

---

## 🎯 Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Angular Environment | ✅ | API URL: http://localhost:5214/api |
| Auth Service | ✅ | No token storage |
| HTTP Interceptor | ✅ | Sends credentials, no auth header |
| Models | ✅ | Token optional |
| CORS Required | ⚠️ | Must enable on backend |
| Password Hashing | ⚠️ | Must implement on backend |
| Build Status | ✅ | No errors |

---

## 🚀 Next Steps

1. Open **[SIMPLE_AUTH_INTEGRATION.md](SIMPLE_AUTH_INTEGRATION.md)** for detailed setup
2. Add CORS with `AllowCredentials()` to your backend
3. Ensure passwords are hashed
4. Start both apps and test

---

**Your Angular app is ready! Just need to configure your backend.** 🎉
