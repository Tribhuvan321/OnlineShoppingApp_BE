/**
 * Add To Cart DTO - Request body sent to backend (uses PascalCase)
 */
export interface AddToCartDto {
  UserID: number;     // Backend expects PascalCase in request
  ProductID: number;  // Backend expects PascalCase in request
  Quantity: number;   // Backend expects PascalCase in request
}

/**
 * Cart Item DTO - Response from backend (uses camelCase)
 */
export interface CartItemDto {
  cartItemID: number;
  productID: number;
  productName: string;
  price: number;
  quantity: number;
  totalPrice: number;
  productUrl?: string;
  availableQuantity?: number;
}

/**
 * Cart Summary DTO - Response from backend (uses camelCase)
 */
export interface CartSummaryDto {
  userID: number;
  cartItems: CartItemDto[];
  totalItems: number;
  totalAmount: number;
}

/**
 * Cart Summary Only DTO - Response from backend (uses camelCase)
 */
export interface CartSummaryOnlyDto {
  userID: number;
  totalItems: number;
  totalAmount: number;
}
