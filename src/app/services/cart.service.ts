import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AddToCartDto, CartSummaryDto, CartSummaryOnlyDto } from '../models/cart.model';
import { environment } from '../../environments/environment';

/**
 * Cart Service
 * Manages shopping cart operations - matches backend CartController
 */
@Injectable({
  providedIn: 'root'
})
export class CartService {
  // Base API URL - matches backend route api/Cart
  private apiUrl = `${environment.apiUrl}/Cart`;

  // Track cart summary for UI updates
  private cartSummarySubject = new BehaviorSubject<CartSummaryDto | null>(null);
  public cartSummary$ = this.cartSummarySubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Get complete cart with all items
   * GET /api/Cart/{userId}
   */
  getCart(userId: number): Observable<CartSummaryDto> {
    return this.http.get<CartSummaryDto>(`${this.apiUrl}/${userId}`, { withCredentials: true })
      .pipe(
        tap(cart => this.cartSummarySubject.next(cart)),
        catchError(this.handleError)
      );
  }

  /**
   * Get cart summary (totals only)
   * GET /api/Cart/{userId}/summary
   */
  getCartSummary(userId: number): Observable<CartSummaryOnlyDto> {
    return this.http.get<CartSummaryOnlyDto>(`${this.apiUrl}/${userId}/summary`, { withCredentials: true })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Add item to cart
   * POST /api/Cart/add
   */
  addToCart(addToCartDto: AddToCartDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/add`, addToCartDto, { withCredentials: true })
      .pipe(
        tap(() => {
          // Refresh cart after adding
          this.getCart(addToCartDto.UserID).subscribe();
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Remove item from cart
   * DELETE /api/Cart/{cartItemId}
   */
  removeFromCart(cartItemId: number, userId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${cartItemId}`, { withCredentials: true })
      .pipe(
        tap(() => {
          // Refresh cart after removing
          this.getCart(userId).subscribe();
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Update cart item quantity
   * PUT /api/Cart/{cartItemId}
   * Body: just the quantity number
   */
  updateCartItem(cartItemId: number, quantity: number, userId: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/${cartItemId}`, quantity, { 
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' }
    })
      .pipe(
        tap(() => {
          // Refresh cart after updating
          this.getCart(userId).subscribe();
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Clear local cart state (called after successful checkout)
   */
  clearCartState(): void {
    this.cartSummarySubject.next(null);
  }

  /**
   * Get current cart summary from BehaviorSubject
   */
  getCurrentCartSummary(): CartSummaryDto | null {
    return this.cartSummarySubject.value;
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred with the cart';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = error.error?.message || `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
