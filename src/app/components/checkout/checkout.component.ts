import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CartSummaryDto, CartItemDto } from '../../models/cart.model';
import { CheckoutDto, OrderDto } from '../../models/order.model';

/**
 * Checkout Component
 * Handles order placement with payment method selection and shipping information
 */
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  checkoutForm!: FormGroup;
  cartItems: CartItemDto[] = [];
  cartSummary: CartSummaryDto | null = null;
  
  paymentMethods = [
    { value: 'Credit Card', label: 'Credit Card', icon: 'bi-credit-card' },
    { value: 'Cash on Delivery', label: 'Cash on Delivery', icon: 'bi-cash-coin' }
  ];
  
  submitted = false;
  loading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get current user
    const currentUser = this.authService.currentUserValue;
    if (!currentUser || !currentUser.userID) {
      this.router.navigate(['/login']);
      return;
    }

    // Load cart from backend
    this.loading = true;
    this.cartService.getCart(currentUser.userID).subscribe({
      next: (cart) => {
        this.cartSummary = cart;
        this.cartItems = cart.cartItems;
        
        // Redirect to cart if empty
        if (this.cartItems.length === 0) {
          this.router.navigate(['/cart']);
          return;
        }
        
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to load cart';
        this.loading = false;
      }
    });

    // Initialize checkout form
    this.checkoutForm = this.formBuilder.group({
      // Shipping Information
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required, Validators.pattern(/^[0-9]{5,6}$/)]],
      
      // Payment Information
      paymentMethod: ['Credit Card', [Validators.required]],
      
      // Credit Card Fields (conditional)
      cardNumber: [''],
      cardName: [''],
      expiryDate: [''],
      cvv: [''],
      
      // Additional
      orderNotes: ['']
    });

    // Add conditional validators for credit card
    this.checkoutForm.get('paymentMethod')?.valueChanges.subscribe(method => {
      this.updateCreditCardValidators(method);
    });

    // Initialize with credit card validators
    this.updateCreditCardValidators('Credit Card');
  }

  /**
   * Update credit card field validators based on payment method
   */
  private updateCreditCardValidators(paymentMethod: string): void {
    const cardNumber = this.checkoutForm.get('cardNumber');
    const cardName = this.checkoutForm.get('cardName');
    const expiryDate = this.checkoutForm.get('expiryDate');
    const cvv = this.checkoutForm.get('cvv');

    if (paymentMethod === 'Credit Card') {
      cardNumber?.setValidators([Validators.required, Validators.pattern(/^[0-9]{16}$/)]);
      cardName?.setValidators([Validators.required, Validators.minLength(3)]);
      expiryDate?.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/[0-9]{2}$/)]);
      cvv?.setValidators([Validators.required, Validators.pattern(/^[0-9]{3,4}$/)]);
    } else {
      cardNumber?.clearValidators();
      cardName?.clearValidators();
      expiryDate?.clearValidators();
      cvv?.clearValidators();
    }

    cardNumber?.updateValueAndValidity();
    cardName?.updateValueAndValidity();
    expiryDate?.updateValueAndValidity();
    cvv?.updateValueAndValidity();
  }

  /**
   * Convenience getter for easy access to form fields
   */
  get f() {
    return this.checkoutForm.controls;
  }

  /**
   * Calculate total with tax
   */
  getTotalWithTax(): number {
    return this.cartSummary ? this.cartSummary.totalAmount * 1.10 : 0;
  }

  /**
   * Calculate tax amount
   */
  getTaxAmount(): number {
    return this.cartSummary ? this.cartSummary.totalAmount * 0.10 : 0;
  }

  /**
   * Check if payment method is credit card
   */
  isCreditCardPayment(): boolean {
    return this.checkoutForm.get('paymentMethod')?.value === 'Credit Card';
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    // Stop if form is invalid
    if (this.checkoutForm.invalid) {
      return;
    }

    // Get current user
    const currentUser = this.authService.currentUserValue;
    if (!currentUser || !currentUser.userID) {
      this.errorMessage = 'User not authenticated';
      return;
    }

    this.loading = true;

    const formValue = this.checkoutForm.value;

    // Prepare checkout DTO - matches backend CheckoutDto
    const checkoutDto: CheckoutDto = {
      UserID: currentUser.userID,
      PaymentMethod: formValue.paymentMethod
    };

    // Submit order
    this.orderService.checkout(checkoutDto).subscribe({
      next: (order: OrderDto) => {
        // Navigate to order confirmation
        this.router.navigate(['/orders'], {
          queryParams: { orderId: order.orderID, success: 'true' }
        });
      },
      error: (error) => {
        this.errorMessage = error.message || 'Failed to place order. Please try again.';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  /**
   * Cancel and return to cart
   */
  cancelCheckout(): void {
    if (confirm('Are you sure you want to cancel checkout?')) {
      this.router.navigate(['/cart']);
    }
  }

  /**
   * Check if a field is invalid and has been touched or submitted
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.checkoutForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }
}
