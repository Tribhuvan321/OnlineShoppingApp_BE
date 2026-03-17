/**
 * Payment Method Enum
 */
export enum PaymentMethod {
  CREDIT_CARD = 'Credit Card',
  CASH_ON_DELIVERY = 'Cash on Delivery'
}

/**
 * Checkout DTO - Request body sent to backend (uses PascalCase)
 */
export interface CheckoutDto {
  UserID: number;          // Backend expects PascalCase in request
  PaymentMethod: string;   // Backend expects PascalCase in request
}

/**
 * Order Detail DTO - Response from backend (uses camelCase)
 */
export interface OrderDetailDto {
  productID: number;
  productName: string;
  quantity: number;
  price: number;
  totalPrice: number;
  productUrl?: string;
}

/**
 * Order DTO - Response from backend (uses camelCase)
 */
export interface OrderDto {
  orderID: number;
  userID: number;
  orderDate: Date;
  orderDetails: OrderDetailDto[];
  totalAmount: number;
}
