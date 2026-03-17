import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * Home Component
 * Landing page with welcome message and quick navigation
 */
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  /**
   * Navigate to products page
   */
  startShopping(): void {
    this.router.navigate(['/products']);
  }

  /**
   * Navigate to login page
   */
  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  /**
   * Navigate to register page
   */
  goToRegister(): void {
    this.router.navigate(['/register']);
  }

  /**
   * Navigate to products page with category filter
   */
  shopByCategory(category: string): void {
    this.router.navigate(['/products'], { queryParams: { category: category } });
  }
}
