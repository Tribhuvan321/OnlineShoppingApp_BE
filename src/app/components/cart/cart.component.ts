import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CartSummaryDto, CartItemDto } from '../../models/cart.model';

/**
 * Cart Component
 * Displays shopping cart items, allows quantity updates and item removal
 */
@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit, OnDestroy {
  cartSummary: CartSummaryDto | null = null;
  
  errorMessage = '';
  successMessage = '';
  loading = false;
  showConfirmModal = false;
  showDeleteModal = false;
  itemToDelete: number | null = null;
  showSuccessToast = false;
  showErrorToast = false;
  toastMessage = '';
  
  private subscriptions = new Subscription();
  private currentUserId: number | null = null;
  private toastTimeout: any;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Get current user ID
    const currentUser = this.authService.currentUserValue;
    if (!currentUser || !currentUser.userID) {
      this.router.navigate(['/login']);
      return;
    }
    this.currentUserId = currentUser.userID;

    // Load cart from backend
    this.loadCart();

    // Subscribe to cart updates
    this.subscriptions.add(
      this.cartService.cartSummary$.subscribe(summary => {
        this.cartSummary = summary;
        this.cdr.detectChanges();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  /**
   * Show success toast notification
   */
  showSuccessNotification(message: string): void {
    this.hideToast();
    this.toastMessage = message;
    this.showSuccessToast = true;
    this.toastTimeout = setTimeout(() => this.hideToast(), 3000);
  }

  /**
   * Show error toast notification
   */
  showErrorNotification(message: string): void {
    this.hideToast();
    this.toastMessage = message;
    this.showErrorToast = true;
    this.toastTimeout = setTimeout(() => this.hideToast(), 4000);
  }

  /**
   * Hide toast notification
   */
  hideToast(): void {
    this.showSuccessToast = false;
    this.showErrorToast = false;
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  /**
   * Load cart from backend
   */
  loadCart(): void {
    if (!this.currentUserId) return;
    
    this.loading = true;
    this.cartService.getCart(this.currentUserId).subscribe({
      next: (cart) => {
        this.loading = false;
      },
      error: (error) => {
        console.error('Load cart error:', error);
        this.errorMessage = error.message || 'Failed to load cart';
        this.loading = false;
      }
    });
  }

  /**
   * Update quantity of a cart item
   */
  updateQuantity(cartItemId: number, newQuantity: number): void {
    if (!this.currentUserId) return;
    
    this.errorMessage = '';
    this.successMessage = '';

    if (newQuantity <= 0) {
      this.showErrorNotification('✗ Quantity must be greater than 0');
      return;
    }

    this.cartService.updateCartItem(cartItemId, newQuantity, this.currentUserId).subscribe({
      next: () => {
        this.showSuccessNotification('✓ Quantity updated successfully!');
      },
      error: (error) => {
        const errorMsg = error.message || 'Failed to update quantity';
        this.showErrorNotification(`✗ ${errorMsg}`);
        // Reload cart to reset quantities to server values
        this.loadCart();
      }
    });
  }

  /**
   * Check if maximum available quantity is reached
   */
  isMaxQuantityReached(item: CartItemDto): boolean {
    if (!item.availableQuantity) return false;
    return item.quantity >= item.availableQuantity;
  }

  /**
   * Increase quantity by 1
   */
  incrementQuantity(item: CartItemDto): void {
    if (item.availableQuantity && item.quantity >= item.availableQuantity) {
      this.showErrorNotification(`✗ Only ${item.availableQuantity} available in stock`);
      return;
    }
    this.updateQuantity(item.cartItemID, item.quantity + 1);
  }

  /**
   * Decrease quantity by 1
   */
  decrementQuantity(item: CartItemDto): void {
    if (item.quantity > 1) {
      this.updateQuantity(item.cartItemID, item.quantity - 1);
    }
  }

  /**
   * Handle manual quantity input
   */
  onQuantityInput(item: CartItemDto, event: Event): void {
    const input = event.target as HTMLInputElement;
    const newQuantity = parseInt(input.value, 10);
    
    // Allow empty field during typing
    if (input.value === '' || input.value === null) {
      return;
    }
    
    if (!isNaN(newQuantity) && newQuantity > 0) {
      this.updateQuantity(item.cartItemID, newQuantity);
    }
  }

  /**
   * Handle quantity input blur (update cart with new quantity or reset if invalid)
   */
  onQuantityBlur(item: CartItemDto, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseInt(input.value, 10);
    
    if (isNaN(value) || value < 1) {
      // Force immediate reset
      input.value = item.quantity.toString();
      this.cdr.detectChanges();
      this.showErrorNotification('✗ Invalid quantity entered');
    } else if (item.availableQuantity && value > item.availableQuantity) {
      // Exceeds available quantity
      input.value = item.quantity.toString();
      this.cdr.detectChanges();
      this.showErrorNotification(`✗ Only ${item.availableQuantity} available in stock`);
    } else if (value !== item.quantity) {
      // Update cart with new valid quantity
      this.updateQuantity(item.cartItemID, value);
    }
  }

  /**
   * Remove item from cart
   */
  removeItem(cartItemId: number): void {
    if (!this.currentUserId) return;
    
    // Show custom confirmation modal
    this.itemToDelete = cartItemId;
    this.showDeleteModal = true;
  }

  /**
   * Cancel item removal
   */
  cancelRemove(): void {
    this.showDeleteModal = false;
    this.itemToDelete = null;
  }

  /**
   * Confirm and execute item removal
   */
  confirmRemove(): void {
    if (!this.currentUserId || !this.itemToDelete) return;
    
    console.log('Removing cart item:', this.itemToDelete, 'for user:', this.currentUserId);
    
    this.showDeleteModal = false;
    const cartItemId = this.itemToDelete;
    this.itemToDelete = null;

    this.cartService.removeFromCart(cartItemId, this.currentUserId).subscribe({
      next: (response) => {
        console.log('Remove item response:', response);
        this.showSuccessNotification('✓ Item removed from cart!');
        // Force immediate cart reload
        this.loadCart();
      },
      error: (error) => {
        console.error('Remove item error:', error);
        // If item not found, it was already deleted - refresh cart
        if (error.message.includes('not found')) {
          this.showErrorNotification('✗ Item was already removed. Refreshing cart...');
          this.loadCart();
        } else {
          const errorMsg = error.message || 'Failed to remove item';
          this.showErrorNotification(`✗ ${errorMsg}`);
        }
      }
    });
  }

  /**
   * Navigate to checkout
   */
  proceedToCheckout(): void {
    this.showCheckoutConfirmation();
  }

  /**
   * Show checkout confirmation modal
   */
  showCheckoutConfirmation(): void {
    if (this.cartSummary && this.cartSummary.cartItems.length > 0) {
      this.showConfirmModal = true;
    }
  }

  /**
   * Cancel checkout
   */
  cancelCheckout(): void {
    this.showConfirmModal = false;
  }

  /**
   * Confirm and proceed to checkout
   */
  confirmCheckout(): void {
    this.showConfirmModal = false;
    this.router.navigate(['/checkout']);
  }

  /**
   * Navigate back to products
   */
  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  /**
   * Get cart items
   */
  get cartItems(): CartItemDto[] {
    return this.cartSummary?.cartItems || [];
  }

  /**
   * Check if cart is empty
   */
  isCartEmpty(): boolean {
    return !this.cartSummary || this.cartSummary.cartItems.length === 0;
  }

  /**
   * Get total items
   */
  get totalItems(): number {
    return this.cartSummary?.totalItems || 0;
  }

  /**
   * Get total amount
   */
  get totalAmount(): number {
    return this.cartSummary?.totalAmount || 0;
  }
}
