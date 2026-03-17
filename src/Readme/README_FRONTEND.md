# ABC Online Shopping Application - Angular Frontend

A comprehensive e-commerce web application built with Angular 17, featuring user authentication, product browsing, shopping cart management, and order processing with Bootstrap UI.

## 📋 Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Running the Application](#running-the-application)
- [Application Features](#application-features)
- [API Requirements](#api-requirements)
- [Validation Rules](#validation-rules)
- [Technology Stack](#technology-stack)
- [Best Practices](#best-practices)

## ✨ Features

### User Module
- **User Registration & Login**
  - Secure registration with comprehensive validation
  - Email and password-based authentication
  - Token-based session management

- **Product Browsing & Search**
  - Browse all available products
  - Search products by name or category
  - Real-time search with debouncing
  - Category-based filtering
  - Stock availability indicators

- **Cart Management**
  - Add/remove products from cart
  - Update product quantities
  - Real-time cart summary (items count & total amount)
  - Cart persistence using localStorage
  - Stock validation

- **Order Placement**
  - Comprehensive checkout process
  - Multiple payment methods (Credit Card / Cash on Delivery)
  - Shipping information collection
  - Order history with detailed view
  - Order status tracking

## 🔧 Prerequisites

Before running this application, ensure you have:

- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **Angular CLI** (v17.x)
- Running **Backend API** (configured endpoints)

## 📦 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd OnlineShoppingApp
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure API endpoints**

The application is already configured to connect to your ASP.NET Core WebAPI at `http://localhost:5214/api`.

To change the API URL, update:
- `src/environments/environment.development.ts` - For development
- `src/environments/environment.ts` - For production

**📘 See [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md) for complete backend setup instructions**

## 📁 Project Structure

```
OnlineShoppingApp/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/              # Navigation header
│   │   │   ├── footer/              # Footer component
│   │   │   ├── home/                # Landing page
│   │   │   ├── login/               # Login page
│   │   │   ├── register/            # Registration page
│   │   │   ├── product-list/        # Products listing & search
│   │   │   ├── cart/                # Shopping cart
│   │   │   ├── checkout/            # Checkout & order placement
│   │   │   └── order-history/       # Order history & details
│   │   ├── services/
│   │   │   ├── auth.service.ts      # Authentication service
│   │   │   ├── product.service.ts   # Product operations
│   │   │   ├── cart.service.ts      # Cart management
│   │   │   └── order.service.ts     # Order operations
│   │   ├── guards/
│   │   │   └── auth.guard.ts        # Route protection
│   │   ├── interceptors/
│   │   │   └── jwt.interceptor.ts   # JWT token injection
│   │   ├── models/
│   │   │   ├── user.model.ts        # User interfaces
│   │   │   ├── product.model.ts     # Product interfaces
│   │   │   ├── cart.model.ts        # Cart interfaces
│   │   │   └── order.model.ts       # Order interfaces
│   │   ├── app-routing.module.ts    # Route configuration
│   │   └── app.module.ts            # Main module
│   ├── styles.css                   # Global styles
│   └── index.html                   # Main HTML file
├── angular.json                      # Angular configuration
├── package.json                      # Dependencies
└── README.md                         # This file
```

## 🚀 Running the Application

### Complete Setup (Frontend + Backend)

1. **Start your ASP.NET Core WebAPI backend first**
   ```powershell
   cd path\to\your\WebAPIProject
   dotnet run
   ```
   Backend should be running at: `http://localhost:5214`

2. **Start the Angular frontend**
   ```bash
   ng serve
   ```
   Navigate to `http://localhost:4200/`

**📘 See [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md) for CORS setup and endpoint configuration**  
**📋 See [BACKEND_CHECKLIST.md](BACKEND_CHECKLIST.md) for backend requirements checklist**  
**🎯 See [API_ENDPOINTS.md](API_ENDPOINTS.md) for complete API documentation**

### Development Server (Frontend Only)
```bash
ng serve
```
Navigate to `http://localhost:4200/`

### Production Build
```bash
ng build --configuration production
```
Build artifacts will be in `dist/` directory.

### Run Tests
```bash
ng test
```

### Code Linting
```bash
ng lint
```

## 🎯 Application Features

### 1. User Registration
- **Route**: `/register`
- **Features**:
  - Form validation with real-time error messages
  - Name, email, and password fields
  - Strong password requirements
  - Unique email validation
  - Success/error notifications

### 2. User Login
- **Route**: `/login`
- **Features**:
  - Email and password authentication
  - Remember me option
  - Redirect to previous page after login
  - Error handling for invalid credentials

### 3. Product Listing
- **Route**: `/products`
- **Features**:
  - Grid layout with product cards
  - Search bar with debouncing
  - Category filter dropdown
  - Stock availability badges
  - Add to cart functionality
  - Real-time cart count updates

### 4. Shopping Cart
- **Route**: `/cart` (Protected)
- **Features**:
  - List all cart items
  - Update quantities with validation
  - Remove items
  - Clear entire cart
  - Real-time total calculation
  - Order summary with tax
  - Proceed to checkout

### 5. Checkout
- **Route**: `/checkout` (Protected)
- **Features**:
  - Shipping information form
  - Payment method selection
  - Credit card details (conditional)
  - Order review
  - Form validation
  - Order notes field

### 6. Order History
- **Route**: `/orders` (Protected)
- **Features**:
  - List all past orders
  - Order status indicators
  - View order details modal
  - Cancel order option
  - Formatted dates
  - Empty state handling

## 🔗 API Requirements

The application expects the following API endpoints:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/search?search=&category=` - Search products
- `GET /api/products/categories` - Get all categories

### Orders
- `POST /api/orders/checkout` - Place order
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/cancel` - Cancel order

## ✅ Validation Rules

### Registration
- **Name**: Required, min 6 characters, letters only
- **Email**: Required, valid email format, unique
- **Password**: Required, min 8 characters, must include:
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character

### Login
- **Email**: Required, valid email format
- **Password**: Required

### Cart
- **Quantity**: Positive integer, cannot exceed available stock
- **Checkout**: Cart cannot be empty

### Checkout
- **Full Name**: Required, min 3 characters
- **Email**: Required, valid email format
- **Phone**: Required, 10 digits
- **Address**: Required, min 10 characters
- **City/State/Zip**: Required
- **Credit Card** (if selected):
  - Card Number: 16 digits
  - Cardholder Name: Required
  - Expiry Date: MM/YY format
  - CVV: 3-4 digits

## 🛠 Technology Stack

- **Framework**: Angular 17
- **UI Library**: Bootstrap 5.3
- **Icons**: Bootstrap Icons
- **Forms**: Reactive Forms
- **HTTP Client**: Angular HttpClient
- **State Management**: RxJS (BehaviorSubject)
- **Routing**: Angular Router
- **Storage**: localStorage

## 📝 Best Practices Implemented

1. **Code Organization**
   - Component-based architecture
   - Separation of concerns (services, models, guards)
   - Modular structure

2. **Type Safety**
   - Strong TypeScript typing
   - Interface definitions for all data models
   - No use of `any` type

3. **Form Validation**
   - Reactive forms with built-in validators
   - Custom validators for complex rules
   - Real-time error feedback

4. **Security**
   - JWT token-based authentication
   - HTTP interceptor for token injection
   - Route guards for protected pages
   - Input validation and sanitization

5. **Performance**
   - Lazy loading support
   - Search debouncing
   - OnPush change detection (where applicable)
   - Efficient RxJS subscriptions management

6. **User Experience**
   - Loading indicators
   - Success/error messages
   - Empty state handling
   - Responsive design
   - Smooth animations

7. **Code Quality**
   - Comprehensive comments
   - Consistent naming conventions
   - DRY principles
   - Reusable components

## 🎨 UI/UX Features

- Responsive design (mobile, tablet, desktop)
- Clean and modern Bootstrap interface
- Smooth transitions and animations
- Interactive hover effects
- Real-time form validation feedback
- Loading states for async operations
- Toast notifications for actions
- Modal dialogs for details

## 🔐 Security Considerations

- Passwords never stored in plain text
- JWT tokens for secure authentication
- HTTP-only cookies (backend requirement)
- XSS protection through Angular's built-in sanitization
- CSRF token support (backend requirement)
- Route guards for protected resources

## 📱 Responsive Design

The application is fully responsive and tested on:
- Desktop (1920x1080 and above)
- Laptop (1366x768)
- Tablet (768x1024)
- Mobile (375x667 and above)

## 🤝 Contributing

1. Follow Angular style guide
2. Write meaningful commit messages
3. Add comments for complex logic
4. Update README for new features
5. Test on multiple browsers

## 📄 License

This project is developed as part of a training assignment for Deloitte.

## 👥 Support

For issues or questions, please contact the development team.

---

**Built with ❤️ using Angular 17 and Bootstrap 5**
