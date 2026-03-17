# Simple Form-Based Authentication Integration

Your backend uses **simple form-based authentication** (no JWT tokens). This guide shows how to integrate it with your Angular frontend.

---

## 🔗 Authentication Flow

1. User registers/logs in → Backend validates credentials
2. Backend hashes password and stores in database
3. Backend returns user data (NO token)
4. Angular stores user data in localStorage
5. Backend manages authentication via **session cookies** or validates on each request

---

## ✅ Angular Configuration (Already Done)

Your Angular app is configured to work with simple form-based auth:

### 1. **Models Updated** ✅
- `AuthResponse.token` is now **optional** (not required)
- User data stored without token

### 2. **Auth Service Updated** ✅
- Register and Login endpoints send credentials
- Store user data (no token) in localStorage
- `withCredentials: true` sends cookies with requests

### 3. **HTTP Interceptor Updated** ✅
- No Authorization header sent (no JWT)
- `withCredentials: true` ensures session cookies are sent
- Handles 401 errors (redirects to login)

---

## 🔧 Required Backend Configuration

### 1. **CORS with Credentials** (CRITICAL!)

```csharp
// Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// ⭐ CORS Configuration - MUST allow credentials for cookies
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200")  // Angular app URL
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();  // ⚠️ CRITICAL for session cookies!
    });
});

var app = builder.Build();

// ⭐ Use CORS before other middleware
app.UseCors("AllowAngularApp");

app.UseAuthentication();  // If using ASP.NET Identity
app.UseAuthorization();
app.MapControllers();

app.Run();
```

**Why `AllowCredentials()`?**
- Allows browser to send/receive cookies
- Required for session-based authentication

---

## 🎯 Backend Controller Requirements

### AuthController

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
            // 1. Validate input
            // 2. Hash password (use BCrypt or Argon2)
            // 3. Store user in database
            // 4. Return user data (NO token needed)
            
            var user = await _authService.RegisterAsync(request);
            
            return Ok(new AuthResponse
            {
                User = user,
                Message = "Registration successful"
                // NO Token field needed
            });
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
            // 1. Find user by email
            // 2. Verify hashed password
            // 3. Create session (if using session-based auth)
            // 4. Return user data (NO token needed)
            
            var user = await _authService.LoginAsync(request);
            
            return Ok(new AuthResponse
            {
                User = user,
                Message = "Login successful"
                // NO Token field needed
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
```

### Response Models

```csharp
public class AuthResponse
{
    public User User { get; set; } = null!;
    public string Message { get; set; } = string.Empty;
    // NO Token property needed
}

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    // Password should NEVER be in responses
}
```

---

## 🔐 Authentication Options

You have **two options** for backend authentication:

### Option 1: Session-Based Authentication (Recommended)

Backend creates a session cookie after successful login.

**Program.cs:**
```csharp
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(30);
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.Cookie.SameSite = SameSiteMode.None;  // For cross-origin (dev)
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;  // HTTPS in production
});

var app = builder.Build();

app.UseCors("AllowAngularApp");
app.UseSession();  // ⭐ Add session middleware
app.UseAuthentication();
app.UseAuthorization();
```

**In Login method:**
```csharp
[HttpPost("Login")]
public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
{
    var user = await _authService.LoginAsync(request);
    
    // Store user ID in session
    HttpContext.Session.SetInt32("UserId", user.Id);
    
    return Ok(new AuthResponse { User = user, Message = "Login successful" });
}
```

**In Protected Endpoints:**
```csharp
[HttpGet("MyOrders")]
public async Task<ActionResult<IEnumerable<Order>>> GetMyOrders()
{
    var userId = HttpContext.Session.GetInt32("UserId");
    if (userId == null)
        return Unauthorized();
    
    var orders = await _orderService.GetUserOrdersAsync(userId.Value);
    return Ok(orders);
}
```

### Option 2: No Backend Auth (Frontend Only)

Backend doesn't validate authentication - just checks if user is logged in on frontend.

**⚠️ Not recommended for production** - anyone can call your API

```csharp
// No session, no token validation
// Backend accepts any request
// Frontend controls what users see
```

If using this option, you might want to at least include userId in request bodies:

```csharp
public class CheckoutRequest
{
    public int UserId { get; set; }  // Send from Angular
    public List<OrderItem> Items { get; set; }
    // ... other fields
}
```

---

## 🔒 Password Hashing

**NEVER store plain text passwords!**

### Using BCrypt (Recommended):

```bash
dotnet add package BCrypt.Net-Next
```

```csharp
using BCrypt.Net;

// Register - Hash password
public async Task<User> RegisterAsync(RegisterRequest request)
{
    // Hash password
    string passwordHash = BCrypt.HashPassword(request.Password);
    
    // Store user with hashed password
    var user = new User
    {
        Name = request.Name,
        Email = request.Email,
        PasswordHash = passwordHash,  // Store hash, not plain text
        Phone = request.Phone,
        Address = request.Address
    };
    
    await _context.Users.AddAsync(user);
    await _context.SaveChangesAsync();
    
    return user;
}

// Login - Verify password
public async Task<User> LoginAsync(LoginRequest request)
{
    var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
    
    if (user == null || !BCrypt.Verify(request.Password, user.PasswordHash))
        throw new UnauthorizedException("Invalid email or password");
    
    return user;
}
```

---

## 📊 Request/Response Examples

### Register Request
```json
POST http://localhost:5214/api/Auth/Register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "phone": "1234567890",
  "address": "123 Main St"
}
```

### Register Response (200 OK)
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St"
  },
  "message": "Registration successful"
}
```

**Note:** No `token` field in response!

### Login Request
```json
POST http://localhost:5214/api/Auth/Login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

### Login Response (200 OK)
```json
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
```

---

## 🧪 Testing

### 1. Test with Swagger
1. Start backend: `dotnet run`
2. Open: `http://localhost:5214/swagger`
3. Test `POST /api/Auth/Register`
4. Test `POST /api/Auth/Login`
5. Verify response has `user` object (no `token`)

### 2. Test with Angular
1. Start frontend: `ng serve`
2. Open: `http://localhost:4200`
3. Register a new user
4. Check browser DevTools:
   - **Network tab**: See request to `/api/Auth/Register`
   - **Application tab** → Local Storage: See stored user data (no token)
   - **Application tab** → Cookies: See session cookie (if using sessions)

---

## ⚠️ Common Issues

### Issue: CORS Error
```
Access to XMLHttpRequest blocked by CORS policy: credentials mode is 'include'
```

**Fix:** Ensure `AllowCredentials()` is in CORS policy

### Issue: Can't Access Protected Endpoints
```
401 Unauthorized on /api/Orders/MyOrders
```

**Fix Options:**
1. If using sessions: Check session is being created and sent
2. If no backend auth: Send userId in request body/query params
3. Check cookies are being sent (Application tab in DevTools)

### Issue: User Data Not Persisting
```
User logged in but lost on page refresh
```

**Fix:** Angular stores user in localStorage - should persist. Check:
```typescript
// In browser console
localStorage.getItem('currentUser')
```

---

## ✅ Checklist

Backend:
- [ ] CORS configured with `AllowCredentials()`
- [ ] AuthController with Register and Login endpoints
- [ ] Password hashing implemented (BCrypt)
- [ ] AuthResponse returns user object (no token)
- [ ] ProductsController with Get endpoints
- [ ] OrdersController with Checkout and MyOrders endpoints
- [ ] Session authentication configured (if using)

Frontend:
- [x] Environment configured with API URL
- [x] Auth service updated (no token required)
- [x] HTTP interceptor sends credentials
- [x] Models updated (token optional)

Testing:
- [ ] Can register user via Swagger
- [ ] Can login via Swagger
- [ ] Can register via Angular UI
- [ ] Can login via Angular UI
- [ ] User data persists in localStorage
- [ ] Can browse products
- [ ] Can checkout (if auth working)

---

## 🎯 Summary

**Your Setup:**
- ✅ Simple form-based authentication (no JWT)
- ✅ Password hashing in backend
- ✅ User data storage (no tokens)
- ✅ Session cookies OR no backend auth

**Key Differences from JWT:**
- ❌ No `Authorization: Bearer {token}` header
- ❌ No token in responses
- ✅ Uses `withCredentials: true` for cookies
- ✅ Simpler authentication flow

**Next Steps:**
1. Add CORS with `AllowCredentials()` to your backend
2. Ensure passwords are hashed
3. Start both applications
4. Test registration and login

---

**For endpoint details, see [API_ENDPOINTS_SIMPLE_AUTH.md](API_ENDPOINTS_SIMPLE_AUTH.md)**
