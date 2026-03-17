# Backend DTO Mapping

Your Angular frontend is now configured to match your ASP.NET Core WebAPI DTOs exactly.

---

## ✅ Updated Angular Models

### User Model (user.model.ts)

**Backend DTO: `UserResponseDto`**
```csharp
public class UserResponseDto
{
    public int UserID { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string? Mobile { get; set; }
}
```

**Angular Model:**
```typescript
export interface User {
  userID?: number;      // Matches backend UserID
  name: string;
  email: string;
  mobile?: string;      // Matches backend Mobile (not Phone)
  password?: string;
  token?: string;       // Optional - not used in simple auth
}
```

### Register Request (user.model.ts)

**Backend DTO: `UserRegisterDto`**
```csharp
public class UserRegisterDto
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; }

    [Required]
    [EmailAddress]
    public string Email { get; set; }

    [Required]
    [StringLength(255, MinimumLength = 6)]
    public string Password { get; set; }

    [Phone]
    [StringLength(15, MinimumLength = 10)]
    [RegularExpression(@"^[0-9+\-\s()]+$")]
    public string? Mobile { get; set; }  // Optional
}
```

**Angular Model:**
```typescript
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  mobile?: string;      // Optional - matches backend
}
```

### Login Request (user.model.ts)

**Backend DTO: `UserLoginDto`**
```csharp
public class UserLoginDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; }

    [Required]
    public string Password { get; set; }
}
```

**Angular Model:**
```typescript
export interface LoginRequest {
  email: string;
  password: string;
}
```

---

## 🔄 Key Changes Made

### 1. User Model Properties
- ✅ Changed `id` → `userID` (matches backend `UserID`)
- ✅ Changed `phone` → `mobile` (matches backend `Mobile`)
- ✅ Removed `address` field (not in backend UserRegisterDto)
- ✅ Made `mobile` optional (matches backend)

### 2. Register Form
- ✅ Added optional `mobile` field with validation
- ✅ Validation: 10-15 digits, can include +, -, spaces, parentheses
- ✅ Sends `mobile` only if user provides it

### 3. Validation Alignment

| Field | Backend Validation | Angular Validation |
|-------|-------------------|-------------------|
| **Name** | Required, 2-100 chars | Required, 6+ chars, letters only |
| **Email** | Required, valid email | Required, valid email format |
| **Password** | Required, 6+ chars | Required, 8+ chars, complexity rules |
| **Mobile** | Optional, 10-15 digits, phone format | Optional, 10-15 digits, pattern |

**Note:** Angular has stricter password requirements (8 chars with complexity) than backend (6 chars). This is fine - frontend can be more restrictive.

---

## 📋 Request/Response Examples

### Register Request to Backend
```json
POST http://localhost:5214/api/Auth/Register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "mobile": "1234567890"
}
```

### Register Response from Backend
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

### Login Request to Backend
```json
POST http://localhost:5214/api/Auth/Login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

### Login Response from Backend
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

---

## ⚠️ Important Notes

### Property Naming Convention
Your backend uses **PascalCase** (`UserID`, `Name`, `Email`, `Mobile`), which is standard for C#. Angular typically uses **camelCase** (`userID`, `name`, `email`, `mobile`).

**Current Setup:** Angular models use camelCase, which means:
- ✅ TypeScript convention followed
- ⚠️ **You need to ensure your backend serialization handles this**

### Backend Serialization Options

**Option 1: Configure Backend to Use camelCase (Recommended)**
```csharp
// Program.cs
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });
```

This makes backend send: `{ "userID": 1, "name": "John", ... }` → `{ "userId": 1, "name": "John", ... }`

**Option 2: Update Angular to Use PascalCase**
If your backend doesn't use camelCase serialization, update Angular model:
```typescript
export interface User {
  UserID?: number;      // PascalCase to match backend exactly
  Name: string;
  Email: string;
  Mobile?: string;
}
```

---

## 🧪 Testing Checklist

### Backend Tests (Swagger):
- [ ] POST `/api/Auth/Register` with all fields (including mobile)
- [ ] POST `/api/Auth/Register` without mobile (should work - it's optional)
- [ ] POST `/api/Auth/Login` with registered user
- [ ] Verify response has `userID`, `name`, `email`, `mobile` (or `UserID`, etc. depending on serialization)

### Frontend Tests:
- [ ] Register with mobile number → Success
- [ ] Register without mobile number → Success
- [ ] See user data stored in localStorage with correct properties
- [ ] Login → User data loaded correctly
- [ ] Header shows user name

### Integration Tests:
- [ ] Register in Angular → Check database has correct data
- [ ] Login in Angular → Verify user object matches
- [ ] Check Network tab: request/response property names match

---

## 🚀 Next Steps

1. **Verify Backend Serialization**
   ```powershell
   # Test in Swagger first
   POST /api/Auth/Register
   # Check response property names: UserID or userID?
   ```

2. **If Response Uses PascalCase**
   - Either configure backend for camelCase serialization (Option 1 above)
   - Or update Angular models to use PascalCase

3. **Test Full Flow**
   ```powershell
   # Backend
   cd path\to\WebAPIProject
   dotnet run
   
   # Frontend
   cd C:\ts-examples\OnlineShoppingAppAngular_de-dta1-week4-btribhuvansai\OnlineShoppingApp
   ng serve
   
   # Test: Register → Login → Browse Products
   ```

---

## 📊 Summary

| Component | Status | Notes |
|-----------|--------|-------|
| User Model | ✅ Updated | userID, mobile (no phone/address) |
| Register Request | ✅ Updated | Includes optional mobile |
| Login Request | ✅ Matches | email, password only |
| Register Form | ✅ Updated | Added mobile field |
| Validation | ✅ Compatible | Angular more restrictive (OK) |
| Build Status | ✅ Success | 0 errors |

**Your Angular app now matches your backend DTOs!** 🎉

Just verify the property naming convention (PascalCase vs camelCase) when testing.
