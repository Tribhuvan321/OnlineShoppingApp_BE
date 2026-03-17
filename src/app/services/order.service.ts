import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { OrderDto, CheckoutDto } from '../models/order.model';
import { CartService } from './cart.service';
import { environment } from '../../environments/environment';

/**
 * Order Service
 * Handles order-related operations - matches backend OrdersController
 */
@Injectable({
  providedIn: 'root'
})
export class OrderService {
  // Base API URL - matches backend route api/Orders
  private apiUrl = `${environment.apiUrl}/Orders`;

  constructor(
    private http: HttpClient,
    private cartService: CartService
  ) { }

  /**
   * Process checkout and create order from cart
   * POST /api/Orders/checkout
   */
  checkout(checkoutDto: CheckoutDto): Observable<OrderDto> {
    return this.http.post<{ message: string; order: OrderDto }>(`${this.apiUrl}/checkout`, checkoutDto, { withCredentials: true })
      .pipe(
        map(response => response.order),
        tap(() => {
          // Clear cart state after successful checkout
          this.cartService.clearCartState();
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Get order history for a user
   * GET /api/Orders/history/{userId}
   */
  getOrderHistory(userId: number): Observable<OrderDto[]> {
    return this.http.get<OrderDto[]>(`${this.apiUrl}/history/${userId}`, { withCredentials: true })
      .pipe(
        // Convert date strings to Date objects
        map(orders => orders.map(order => ({
          ...order,
          orderDate: new Date(order.orderDate)
        }))),
        catchError(this.handleError)
      );
  }

  /**
   * Get order details by ID
   * GET /api/Orders/{orderId}
   */
  getOrderDetails(orderId: number): Observable<OrderDto> {
    return this.http.get<OrderDto>(`${this.apiUrl}/${orderId}`, { withCredentials: true })
      .pipe(
        // Convert date string to Date object
        map(order => ({
          ...order,
          orderDate: new Date(order.orderDate)
        })),
        catchError(this.handleError)
      );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred with your order';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = error.error?.message || error.message || errorMessage;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
