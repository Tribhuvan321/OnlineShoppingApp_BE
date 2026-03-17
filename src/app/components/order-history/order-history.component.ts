import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { OrderDto } from '../../models/order.model';

/**
 * Order History Component
 * Displays user's past orders with details
 */
@Component({
  selector: 'app-order-history',
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.css']
})
export class OrderHistoryComponent implements OnInit, OnDestroy {
  orders: OrderDto[] = [];
  selectedOrder: OrderDto | null = null;
  
  loading = false;
  errorMessage = '';
  successMessage = '';
  showSuccessToast = false;
  showErrorToast = false;
  toastMessage = '';
  
  // For modal display
  showOrderDetails = false;
  
  private toastTimeout: any;

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadOrders();
    
    // Check for success message from checkout
    this.route.queryParams.subscribe(params => {
      if (params['success'] === 'true') {
        this.showSuccessNotification('✓ Order placed successfully!');
      }
    });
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
   * Load all orders for the current user
   */
  loadOrders(): void {
    this.loading = true;

    // Get current user
    const currentUser = this.authService.currentUserValue;
    if (!currentUser || !currentUser.userID) {
      this.showErrorNotification('✗ User not authenticated');
      this.loading = false;
      return;
    }

    this.orderService.getOrderHistory(currentUser.userID).subscribe({
      next: (orders) => {
        // Sort orders by date (newest first)
        this.orders = orders.sort((a, b) => 
          new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
        );
        this.loading = false;
      },
      error: (error) => {
        this.showErrorNotification(`✗ ${error.message || 'Failed to load orders'}`);
        this.loading = false;
      }
    });
  }

  /**
   * View order details
   * @param order - Order to view
   */
  viewOrderDetails(order: OrderDto): void {
    this.selectedOrder = order;
    this.showOrderDetails = true;
  }

  /**
   * Close order details modal
   */
  closeOrderDetails(): void {
    this.showOrderDetails = false;
    this.selectedOrder = null;
  }

  /**
   * Calculate order total with tax
   * @param order - Order
   */
  getOrderTotalWithTax(order: OrderDto): number {
    return order.totalAmount * 1.10; // 10% tax
  }

  /**
   * Format date for display
   * @param date - Date to format
   */
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Check if orders list is empty
   */
  hasOrders(): boolean {
    return this.orders.length > 0;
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
