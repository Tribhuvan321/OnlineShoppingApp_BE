import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { User } from '../../models/user.model';
import { CartSummaryOnlyDto } from '../../models/cart.model';

/**
 * Header Component
 * Displays navigation bar with brand name, navigation links, cart info, and user profile
 */
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  cartSummary: CartSummaryOnlyDto = { userID: 0, totalItems: 0, totalAmount: 0 };
  
  private subscriptions: Subscription = new Subscription();

  constructor(
    public authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to current user changes
    this.subscriptions.add(
      this.authService.currentUser.subscribe(user => {
        this.currentUser = user;
      })
    );

    // Subscribe to cart summary changes
    this.subscriptions.add(
      this.cartService.cartSummary$.subscribe(summary => {
        if (summary) {
          this.cartSummary = {
            userID: summary.userID,
            totalItems: summary.totalItems,
            totalAmount: summary.totalAmount
          };
        } else {
          this.cartSummary = { userID: 0, totalItems: 0, totalAmount: 0 };
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /**
   * Logout current user
   */
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }
}
