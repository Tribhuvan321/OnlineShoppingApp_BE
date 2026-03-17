import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { ProductDto } from '../../models/product.model';
import { AddToCartDto } from '../../models/cart.model';

/**
 * Product List Component
 * Displays all products with search and filter functionality
 * Allows users to add products to cart
 */
@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: ProductDto[] = [];
  filteredProducts: ProductDto[] = [];
  categories: string[] = [];
  productQuantities: Map<number, number> = new Map();
  
  searchTerm = '';
  selectedCategories: string[] = [];
  showCategoryFilter = false;
  
  loading = false;
  errorMessage = '';
  successMessage = '';
  showSuccessToast = false;
  showErrorToast = false;
  toastMessage = '';
  
  private searchSubject = new Subject<string>();
  private subscriptions = new Subscription();
  private toastTimeout: any;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.setupSearchDebounce();
    
    // Check for category query param from home page
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.selectedCategories = [params['category']];
        // Wait for products to load before applying filter
        setTimeout(() => this.applyFilters(), 100);
      }
    });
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
   * Load all products from the service
   */
  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.filteredProducts = products;
        this.extractCategories();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load products';
        this.loading = false;
      }
    });
  }

  /**
   * Setup search input debouncing to avoid excessive filtering
   */
  setupSearchDebounce(): void {
    this.subscriptions.add(
      this.searchSubject
        .pipe(
          debounceTime(300),
          distinctUntilChanged()
        )
        .subscribe(searchTerm => {
          this.searchTerm = searchTerm;
          this.searchProducts();
        })
    );
  }

  /**
   * Handle search input changes
   */
  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  /**
   * Search products using backend API
   */
  searchProducts(): void {
    if (!this.searchTerm.trim()) {
      this.applyFilters();
      return;
    }

    // Use frontend filtering for immediate and reliable results
    this.applyFilters();
  }

  /**
   * Extract unique categories from products
   */
  extractCategories(): void {
    const categorySet = new Set(this.products.map(p => p.categoryName));
    this.categories = Array.from(categorySet).sort();
  }

  /**
   * Handle category selection change
   */
  onCategoryChange(category: string, event: any): void {
    if (event.target.checked) {
      this.selectedCategories.push(category);
    } else {
      this.selectedCategories = this.selectedCategories.filter(c => c !== category);
    }
    this.applyFilters();
  }

  /**
   * Check if category is selected
   */
  isCategorySelected(category: string): boolean {
    return this.selectedCategories.includes(category);
  }

  /**
   * Toggle category filter dropdown
   */
  toggleCategoryFilter(): void {
    this.showCategoryFilter = !this.showCategoryFilter;
  }

  /**
   * Apply all filters (search + category)
   */
  applyFilters(): void {
    let filtered = [...this.products];

    // Apply category filter
    if (this.selectedCategories.length > 0) {
      filtered = filtered.filter(p => this.selectedCategories.includes(p.categoryName));
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p => 
        p.productName.toLowerCase().includes(term) ||
        p.categoryName.toLowerCase().includes(term)
      );
    }

    this.filteredProducts = filtered;
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategories = [];
    this.filteredProducts = this.products;
    this.loadProducts();
  }

  /**
   * Get quantity for a product
   */
  getProductQuantity(productId: number): number {
    return this.productQuantities.get(productId) || 1;
  }

  /**
   * Handle manual quantity input (same pattern as cart page)
   */
  onQuantityInput(product: ProductDto, event: Event): void {
    const input = event.target as HTMLInputElement;
    const newQuantity = parseInt(input.value, 10);
    
    // Allow empty field during typing
    if (input.value === '' || input.value === null) {
      return;
    }
    
    if (!isNaN(newQuantity) && newQuantity >= 1) {
      if (newQuantity <= product.availableQuantity) {
        this.productQuantities.set(product.productID, newQuantity);
      } else {
        this.showErrorNotification('✗ Quantity exceeds available stock');
      }
    }
  }

  /**
   * Handle quantity input blur (reset to 1 if invalid)
   */
  onQuantityBlur(product: ProductDto, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseInt(input.value, 10);
    
    if (isNaN(value) || value < 1) {
      this.productQuantities.set(product.productID, 1);
      input.value = '1';
      this.showErrorNotification('✗ Invalid quantity');
    } else if (value > product.availableQuantity) {
      this.productQuantities.set(product.productID, 1);
      input.value = '1';
      this.showErrorNotification('✗ Quantity exceeds available stock');
    }
  }

  /**
   * Increment product quantity (same pattern as cart page)
   */
  incrementQuantity(product: ProductDto): void {
    const current = this.getProductQuantity(product.productID);
    if (current < product.availableQuantity) {
      this.productQuantities.set(product.productID, current + 1);
    }
  }

  /**
   * Decrement product quantity (same pattern as cart page)
   */
  decrementQuantity(product: ProductDto): void {
    const current = this.getProductQuantity(product.productID);
    if (current > 1) {
      this.productQuantities.set(product.productID, current - 1);
    }
  }

  /**
   * Add product to cart
   */
  addToCart(product: ProductDto): void {
    console.log('Add to cart clicked for product:', product);
    console.log('Is authenticated:', this.authService.isAuthenticated());
    
    if (!this.authService.isAuthenticated()) {
      this.showErrorNotification('✗ Please login to add items to cart');
      return;
    }

    const currentUser = this.authService.currentUserValue;
    console.log('Current user:', currentUser);
    
    if (!currentUser || !currentUser.userID) {
      this.showErrorNotification('✗ User not authenticated properly');
      console.error('userID missing. Current user:', currentUser);
      return;
    }

    const quantity = this.getProductQuantity(product.productID);

    // Create AddToCartDto (backend expects PascalCase in request body)
    const addToCartDto: AddToCartDto = {
      UserID: currentUser.userID,
      ProductID: product.productID,
      Quantity: quantity
    };
    
    console.log('Adding to cart with DTO:', addToCartDto);

    this.cartService.addToCart(addToCartDto).subscribe({
      next: () => {
        this.showSuccessNotification(`✓ ${product.productName} (${quantity}) added to cart!`);
        // Reset quantity to 1 after successful add
        this.productQuantities.set(product.productID, 1);
      },
      error: (error) => {
        console.error('Add to cart error:', error);
        const errorMsg = error.message || 'Failed to add item to cart';
        this.showErrorNotification(`✗ ${errorMsg}`);
      }
    });
  }

  /**
   * Navigate to product details page
   */
  viewProductDetails(productId: number): void {
    this.router.navigate(['/products', productId]);
  }
}
