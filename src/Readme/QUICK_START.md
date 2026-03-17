# Quick Start Guide - ABC Online Shopping Application

## 🚀 Quick Setup (5 Minutes)

### Step 1: Prerequisites Check
```bash
node --version  # Should be v18+ 
npm --version   # Should be v9+
ng version      # Should be Angular CLI 17+
```

### Step 2: Install Dependencies
```bash
cd OnlineShoppingApp
npm install
```

### Step 3: Start Development Server
```bash
ng serve
```

### Step 4: Open in Browser
Navigate to: `http://localhost:4200/`

---

## 📱 Application Flow

### First Time User Journey:

1. **Landing Page** (`/`)
   - Click "Register" in the navbar or "Create Account" button

2. **Registration** (`/register`)
   - Fill in: Name, Email, Password, Confirm Password
   - Click "Register"
   - Auto-redirect to Products page

3. **Browse Products** (`/products`)
   - Use search bar to find products
   - Filter by category
   - Click "Add to Cart" to add items

4. **Shopping Cart** (`/cart`)
   - View cart items
   - Update quantities
   - Remove items
   - Click "Proceed to Checkout"

5. **Checkout** (`/checkout`)
   - Fill shipping information
   - Select payment method (Credit Card or COD)
   - Review order summary
   - Click "Place Order"

6. **Order Confirmation** (`/orders`)
   - View order confirmation
   - Check order history
   - View order details

### Returning User Journey:

1. **Login** (`/login`)
   - Enter email and password
   - Click "Login"
   - Redirected to Products page

2. Continue from Step 3 above

---

## 🧪 Testing the Application

### Test User Registration:
```
Name: John Smith
Email: john.smith@example.com
Password: Pass@1234
```

### Test Login:
- Use the credentials from registration above

### Test Product Search:
- Try searching for: "laptop", "phone", "book"
- Try filtering by categories

### Test Cart Operations:
- Add 2-3 products
- Change quantities
- Remove an item
- Clear cart

### Test Checkout:
- Fill all required fields
- Test both payment methods
- Check validation errors

---

## ⚙️ Configuration

### API Base URL (Default: http://localhost:3000/api)

To change API endpoints, update these files:

1. **Auth Service** - `src/app/services/auth.service.ts` (Line 16)
```typescript
private apiUrl = 'YOUR_API_URL/auth';
```

2. **Product Service** - `src/app/services/product.service.ts` (Line 15)
```typescript
private apiUrl = 'YOUR_API_URL/products';
```

3. **Order Service** - `src/app/services/order.service.ts` (Line 16)
```typescript
private apiUrl = 'YOUR_API_URL/orders';
```

---

## 🔍 Troubleshooting

### Issue: Port 4200 already in use
```bash
ng serve --port 4300
```

### Issue: Module not found
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: API connection refused
- Ensure backend server is running
- Check API URLs in service files
- Verify CORS is enabled on backend

### Issue: Authentication not working
- Clear browser localStorage
- Check token format in backend response
- Verify JWT interceptor is working

---

## 📋 Feature Checklist

- ✅ User Registration with validation
- ✅ User Login with JWT authentication
- ✅ Product listing with search and filter
- ✅ Shopping cart management
- ✅ Order checkout with payment options
- ✅ Order history and tracking
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Route protection with guards
- ✅ Real-time cart updates
- ✅ Form validation with error messages

---

## 🎯 Key Milestones Completed

### Milestone 1: Authentication ✓
- [x] Registration page with validations
- [x] Login page with validations
- [x] JWT token management
- [x] Route guards

### Milestone 2: Product Management ✓
- [x] Product listing page
- [x] Search functionality
- [x] Category filtering
- [x] Stock management

### Milestone 3: Cart Management ✓
- [x] Add to cart
- [x] Update quantities
- [x] Remove items
- [x] Cart persistence

### Milestone 4: Order History ✓
- [x] View past orders
- [x] Order details
- [x] Order status

### Milestone 5: Order Placement ✓
- [x] Checkout form
- [x] Payment method selection
- [x] Order confirmation

### Milestone 6: Deployment Preparation ✓
- [x] Build configuration
- [x] Production optimizations
- [x] Documentation

---

## 🛠 Development Commands

```bash
# Start development server
ng serve

# Build for production
ng build --configuration production

# Run unit tests
ng test

# Run end-to-end tests
ng e2e

# Lint code
ng lint

# Generate component
ng generate component component-name

# Generate service
ng generate service service-name
```

---

## 📚 Learning Resources

- [Angular Documentation](https://angular.io/docs)
- [Bootstrap Documentation](https://getbootstrap.com/docs/)
- [RxJS Documentation](https://rxjs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

---

## 💡 Tips for Developers

1. **Enable Source Maps**: Already configured for debugging
2. **Use Angular DevTools**: Install Chrome extension for debugging
3. **Check Console**: Open browser console for errors
4. **Network Tab**: Monitor API calls in browser DevTools
5. **Local Storage**: Check Application tab for stored data

---

## 🎨 UI/UX Tips

- Application uses Bootstrap 5.3 for styling
- Bootstrap Icons for all icons
- Responsive breakpoints: xs (0), sm (576px), md (768px), lg (992px), xl (1200px)
- Color scheme: Primary (Blue), Success (Green), Danger (Red), Warning (Yellow)

---

## 🔐 Security Notes

- Passwords are validated but not encrypted in frontend
- JWT tokens stored in localStorage
- HTTP interceptor adds Authorization header
- Protected routes require authentication
- XSS protection enabled by default in Angular

---

**Happy Coding! 🚀**
