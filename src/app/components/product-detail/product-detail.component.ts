import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { ProductDto } from '../../models/product.model';
import { AddToCartDto } from '../../models/cart.model';

/**
 * Product Detail Component
 * Displays detailed information about a specific product
 * Allows users to add product to cart
 */
@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: ProductDto | null = null;
  quantity = 1;
  
  loading = false;
  errorMessage = '';
  showSuccessToast = false;
  showErrorToast = false;
  toastMessage = '';
  
  private toastTimeout: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    // Get product ID from route
    const productId = this.route.snapshot.paramMap.get('id');
    
    if (productId) {
      this.loadProduct(+productId);
    } else {
      this.errorMessage = 'Invalid product ID';
      this.router.navigate(['/products']);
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
   * Load product details
   */
  loadProduct(productId: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getProductById(productId).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load product details';
        this.loading = false;
        // Redirect back to products after 3 seconds
        setTimeout(() => this.router.navigate(['/products']), 3000);
      }
    });
  }

  /**
   * Increment quantity
   */
  incrementQuantity(): void {
    if (this.product && this.quantity < this.product.availableQuantity) {
      this.quantity++;
    }
  }

  /**
   * Decrement quantity
   */
  decrementQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  /**
   * Handle manual quantity input
   */
  onQuantityInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const newQuantity = parseInt(input.value, 10);
    
    // Allow empty field during typing
    if (input.value === '' || input.value === null) {
      return;
    }
    
    if (!isNaN(newQuantity) && newQuantity >= 1 && this.product) {
      if (newQuantity <= this.product.availableQuantity) {
        this.quantity = newQuantity;
      } else {
        this.showErrorNotification('✗ Quantity exceeds available stock');
      }
    }
  }

  /**
   * Handle quantity input blur (reset to 1 if invalid)
   */
  onQuantityBlur(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseInt(input.value, 10);
    
    if (isNaN(value) || value < 1) {
      this.quantity = 1;
      input.value = '1';
      this.showErrorNotification('✗ Invalid quantity');
    } else if (this.product && value > this.product.availableQuantity) {
      this.quantity = 1;
      input.value = '1';
      this.showErrorNotification('✗ Quantity exceeds available stock');
    }
  }

  /**
   * Add product to cart
   */
  addToCart(): void {
    if (!this.product) return;

    // Check authentication
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: `/products/${this.product.productID}` } 
      });
      return;
    }

    // Check stock
    if (this.product.availableQuantity === 0) {
      this.showErrorNotification('✗ Product is out of stock');
      return;
    }

    // Get current user
    const currentUser = this.authService.currentUserValue;
    if (!currentUser || !currentUser.userID) {
      this.showErrorNotification('✗ User not authenticated');
      return;
    }

    // Prepare cart item
    const cartItem: AddToCartDto = {
      UserID: currentUser.userID,
      ProductID: this.product.productID,
      Quantity: this.quantity
    };

    // Add to cart
    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.showSuccessNotification(`✓ ${this.quantity} item(s) added to cart!`);
        // Reset quantity to 1 after successful add
        this.quantity = 1;
      },
      error: (error) => {
        const errorMsg = error.message || 'Failed to add to cart';
        this.showErrorNotification(`✗ ${errorMsg}`);
      }
    });
  }

  /**
   * Navigate back to products
   */
  goBack(): void {
    this.router.navigate(['/products']);
  }

  /**
   * Check if product is in stock
   */
  isInStock(): boolean {
    return this.product ? this.product.availableQuantity > 0 : false;
  }

  /**
   * Get stock status class
   */
  getStockStatusClass(): string {
    if (!this.product) return '';
    
    if (this.product.availableQuantity === 0) return 'text-danger';
    if (this.product.availableQuantity < 10) return 'text-warning';
    return 'text-success';
  }

  /**
   * Get stock status text
   */
  getStockStatusText(): string {
    if (!this.product) return '';
    
    if (this.product.availableQuantity === 0) return 'Out of Stock';
    if (this.product.availableQuantity < 10) return `Only ${this.product.availableQuantity} left!`;
    return `${this.product.availableQuantity} in stock`;
  }

  /**
   * Cleanup on component destroy
   */
  ngOnDestroy(): void {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }
}
