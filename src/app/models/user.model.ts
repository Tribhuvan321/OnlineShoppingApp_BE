/**
 * User Model
 * Represents a user in the system with authentication details
 * Backend returns camelCase (ASP.NET Core default JSON serialization)
 */
export interface User {
  userID?: number;      // Backend returns userID (camelCase)
  name: string;         // camelCase from backend
  email: string;        // camelCase from backend
  mobile?: string;      // camelCase from backend
  password?: string;
}

/**
 * Registration Data Transfer Object
 * Used for user registration
 * Matches backend UserRegisterDto exactly (PascalCase)
 */
export interface RegisterRequest {
  Name: string;         // PascalCase to match backend
  Email: string;        // PascalCase to match backend
  Password: string;     // PascalCase to match backend
  Mobile?: string;      // PascalCase, optional in backend
}

/**
 * Login Data Transfer Object
 * Used for user authentication
 * Matches backend UserLoginDto exactly (PascalCase)
 */
export interface LoginRequest {
  Email: string;        // PascalCase to match backend
  Password: string;     // PascalCase to match backend
}

/**
 * Authentication Response
 * Returned upon successful login or registration
 */
export interface AuthResponse {
  user: User;
  message?: string;
}
