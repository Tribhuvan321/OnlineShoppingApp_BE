# Backend Controller Implementation for Angular Integration

Based on your UserService, here's the complete AuthController setup for Angular integration.

---

## 🎯 Required: Program.cs Configuration

Add camelCase JSON serialization to match Angular's property naming:

```csharp
var builder = WebApplication.CreateBuilder(args);

// Add Controllers with camelCase JSON serialization
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // ⭐ CRITICAL: Convert PascalCase to camelCase for Angular
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });

// CORS configuration (required)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        policy => policy.WithOrigins("http://localhost:4200")
                       .AllowAnyHeader()
                       .AllowAnyMethod()
                       .AllowCredentials());
});

var app = builder.Build();

// Use CORS before other middleware
app.UseCors("AllowAngularApp");

// ... rest of configuration
```

**Without camelCase serialization:**
- Backend sends: `{ "UserID": 1, "Name": "John", "Email": "...", "Mobile": "..." }`
- Angular expects: `{ "userID": 1, "name": "John", "email": "...", "mobile": "..." }`
- Result: ❌ Properties won't bind correctly

**With camelCase serialization:**
- Backend sends: `{ "userID": 1, "name": "John", "email": "...", "mobile": "..." }`
- Angular receives correctly: ✅ Works perfectly

---

## 🎯 AuthController Implementation

Here's the complete controller to match your UserService and Angular frontend:

```csharp
using Microsoft.AspNetCore.Mvc;
using OnlineShoppingApp_de_dta1_week3_btribhuvansai.DTOs;
using OnlineShoppingApp_de_dta1_week3_btribhuvansai.Services;
using OnlineShoppingApp_de_dta1_week3_btribhuvansai.Exceptions;

namespace OnlineShoppingApp_de_dta1_week3_btribhuvansai.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(IUserService userService, ILogger<AuthController> logger)
        {
            _userService = userService;
            _logger = logger;
        }

        /// <summary>
        /// Register a new user
        /// </summary>
        /// <param name="registerDto">User registration data</param>
        /// <returns>User information with success message</returns>
        [HttpPost("Register")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Register([FromBody] UserRegisterDto registerDto)
        {
            try
            {
                var user = await _userService.RegisterAsync(registerDto);
                
                if (user == null)
                {
                    return BadRequest(new { message = "Registration failed" });
                }

                // Return format matches Angular AuthResponse interface
                return Ok(new 
                {
                    user = user,  // UserResponseDto with userID, name, email, mobile
                    message = "User registered successfully"
                    // No token - using simple form-based auth
                });
            }
            catch (DuplicateException ex)
            {
                // Email already exists
                _logger.LogWarning("Registration failed: {Message}", ex.Message);
                return BadRequest(new { message = ex.Message });
            }
            catch (AppException ex)
            {
                // Application-specific error
                _logger.LogError(ex, "Application error during registration");
                return StatusCode(500, new { message = "An error occurred during registration" });
            }
            catch (Exception ex)
            {
                // Unexpected error
                _logger.LogError(ex, "Unexpected error during registration");
                return StatusCode(500, new { message = "An unexpected error occurred" });
            }
        }

        /// <summary>
        /// Login user with email and password
        /// </summary>
        /// <param name="loginDto">User login credentials</param>
        /// <returns>User information with success message</returns>
        [HttpPost("Login")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Login([FromBody] UserLoginDto loginDto)
        {
            try
            {
                var user = await _userService.LoginAsync(loginDto);
                
                if (user == null)
                {
                    // Invalid credentials
                    _logger.LogWarning("Login failed for email: {Email}", loginDto.Email);
                    return BadRequest(new { message = "Invalid email or password" });
                }

                // Return format matches Angular AuthResponse interface
                return Ok(new 
                {
                    user = user,  // UserResponseDto with userID, name, email, mobile
                    message = "Login successful"
                    // No token - using simple form-based auth
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during login for email: {Email}", loginDto.Email);
                return StatusCode(500, new { message = "An error occurred during login" });
            }
        }
    }
}
```

---

## 📊 Request/Response Flow

### Registration Flow

**Angular sends:**
```json
POST /api/Auth/Register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "mobile": "1234567890"
}
```

**Your UserService:**
1. Checks if email exists → throws `DuplicateException` if duplicate
2. Hashes password with BCrypt
3. Uses AutoMapper to create User entity
4. Saves to database
5. Returns `UserResponseDto`

**Controller returns (with camelCase):**
```json
{
  "user": {
    "userID": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "mobile": "1234567890"
  },
  "message": "User registered successfully"
}
```

**Angular receives and:**
- Stores user in localStorage: `{ userID: 1, name: "John Doe", ... }`
- Updates auth state
- Redirects to products page

---

### Login Flow

**Angular sends:**
```json
POST /api/Auth/Login
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Your UserService:**
1. Finds user by email
2. Verifies password with BCrypt
3. Returns `UserResponseDto` or `null`

**Controller returns on success (with camelCase):**
```json
{
  "user": {
    "userID": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "mobile": "1234567890"
  },
  "message": "Login successful"
}
```

**Controller returns on failure:**
```json
{
  "message": "Invalid email or password"
}
```

---

## ✅ What Angular Gets

With camelCase serialization configured:

```typescript
// Angular receives this format
interface AuthResponse {
  user: {
    userID: number;      // ✅ Matches User.userID
    name: string;        // ✅ Matches User.name
    email: string;       // ✅ Matches User.email
    mobile?: string;     // ✅ Matches User.mobile
  };
  message: string;       // ✅ Matches AuthResponse.message
}
```

---

## 🧪 Testing Checklist

### 1. Test Backend Alone (Swagger)

```
✅ POST /api/Auth/Register
   Body: { "Name": "Test", "Email": "test@example.com", "Password": "Test123!", "Mobile": "1234567890" }
   Expected: 200 OK with { "user": {...}, "message": "..." }
   
✅ POST /api/Auth/Register (duplicate email)
   Body: Same email as above
   Expected: 400 Bad Request with { "message": "User with email '...' already exists." }
   
✅ POST /api/Auth/Login
   Body: { "Email": "test@example.com", "Password": "Test123!" }
   Expected: 200 OK with { "user": {...}, "message": "..." }
   
✅ POST /api/Auth/Login (wrong password)
   Body: { "Email": "test@example.com", "Password": "WrongPassword" }
   Expected: 400 Bad Request with { "message": "Invalid email or password" }
```

### 2. Check Response Property Names

In Swagger response, verify:
```json
{
  "user": {
    "userID": 1,    // ✅ camelCase (not UserID)
    "name": "...",
    "email": "...",
    "mobile": "..."
  }
}
```

If you see `"UserID"` (PascalCase), add the camelCase configuration to Program.cs!

### 3. Test Angular Integration

```powershell
# Start backend
dotnet run

# Start frontend
ng serve

# Test in browser
1. Go to http://localhost:4200/register
2. Fill form with mobile number
3. Submit
4. Check DevTools Network tab:
   - Request to http://localhost:5214/api/Auth/Register
   - Status: 200 OK
   - Response: { "user": {...}, "message": "..." }
5. Check DevTools Application tab → Local Storage:
   - "currentUser" = { "userID": 1, "name": "...", ... }
6. Verify redirect to products page
7. Check header shows user name
```

---

## ⚠️ Common Issues

### Issue 1: Properties Not Binding
**Symptom:** User object is empty or undefined in Angular  
**Cause:** Backend using PascalCase, Angular expecting camelCase  
**Fix:** Add camelCase JSON serialization to Program.cs (see above)

### Issue 2: CORS Error
**Symptom:** `Access to XMLHttpRequest blocked by CORS policy`  
**Fix:** Ensure CORS is configured with `AllowCredentials()` and applied before `UseAuthorization()`

### Issue 3: Mobile Field Not Saving
**Symptom:** Mobile always null in database  
**Fix:** Ensure AutoMapper profile maps Mobile property correctly:
```csharp
CreateMap<UserRegisterDto, User>()
    .ForMember(dest => dest.Password, opt => opt.Ignore()); // Handled separately
```

---

## 📦 Complete Program.cs Example

```csharp
using Microsoft.EntityFrameworkCore;
using OnlineShoppingApp_de_dta1_week3_btribhuvansai.Data;
using OnlineShoppingApp_de_dta1_week3_btribhuvansai.Services;
using OnlineShoppingApp_de_dta1_week3_btribhuvansai.Middleware;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add Controllers with camelCase JSON
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull;
    });

// Register services
builder.Services.AddScoped<IUserService, UserService>();

// Add AutoMapper
builder.Services.AddAutoMapper(typeof(Program));

// Add Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        policy => policy.WithOrigins("http://localhost:4200")
                       .AllowAnyHeader()
                       .AllowAnyMethod()
                       .AllowCredentials());
});

var app = builder.Build();

// Configure middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAngularApp");  // Before UseAuthorization
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

---

## ✅ Integration Summary

| Component | Status | Match |
|-----------|--------|-------|
| UserService returns UserResponseDto | ✅ | Angular expects user object |
| Password hashing with BCrypt | ✅ | Security requirement met |
| Email uniqueness check | ✅ | Prevents duplicates |
| Login returns null on failure | ✅ | Angular handles errors |
| **camelCase serialization** | ⚠️ | **ADD TO Program.cs** |
| Controller response format | ✅ | Matches AuthResponse |
| AutoMapper usage | ✅ | Clean DTO mapping |

---

## 🚀 Next Steps

1. **Add camelCase serialization to Program.cs** (critical!)
2. **Verify AuthController matches example above**
3. **Test in Swagger** → Verify response property names are camelCase
4. **Start both apps** → Test registration and login
5. **Check browser console** → No errors
6. **Verify localStorage** → User saved with correct properties

**Your backend is solid! Just need the camelCase config and you're ready to go!** 🎉
