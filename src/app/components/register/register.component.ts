import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * Register Component
 * Handles user registration with comprehensive form validation
 * 
 * Validation Rules:
 * - Name: Required, minimum 6 characters, letters only
 * - Email: Required, valid email format, unique
 * - Password: Required, minimum 8 characters, must include uppercase, lowercase, number, and special character
 */
@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Redirect to products if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/products']);
      return;
    }

    // Initialize registration form with validators
    this.registerForm = this.formBuilder.group({
      name: ['', [
        Validators.required,
        Validators.minLength(6),
        this.lettersOnlyValidator
      ]],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      mobile: ['', [
        Validators.pattern(/^[0-9+\-\s()]{10,15}$/)  // Optional, matches backend: 10-15 characters, digits, +, -, spaces, parentheses
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        this.passwordStrengthValidator
      ]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  /**
   * Custom validator: Ensures name contains only letters
   */
  private lettersOnlyValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    const lettersOnly = /^[a-zA-Z\s]+$/;
    return lettersOnly.test(control.value) ? null : { lettersOnly: true };
  }

  /**
   * Custom validator: Ensures password meets strength requirements
   * Must include: uppercase, lowercase, number, and special character
   */
  private passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const hasUpperCase = /[A-Z]/.test(control.value);
    const hasLowerCase = /[a-z]/.test(control.value);
    const hasNumber = /[0-9]/.test(control.value);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(control.value);

    const passwordValid = hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;

    return passwordValid ? null : { passwordStrength: true };
  }

  /**
   * Custom validator: Ensures password and confirm password match
   */
  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  /**
   * Convenience getter for easy access to form fields
   */
  get f() {
    return this.registerForm.controls;
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Stop if form is invalid
    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;

    const { name, email, mobile, password } = this.registerForm.value;
    
    // Build request with PascalCase to match backend
    const registerData: any = { 
      Name: name, 
      Email: email, 
      Password: password 
    };
    if (mobile && mobile.trim()) {
      registerData.Mobile = mobile;
    }
    
    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.successMessage = 'Registration successful! Redirecting to products...';
        setTimeout(() => {
          this.router.navigate(['/products']);
        }, 1500);
      },
      error: (error) => {
        this.errorMessage = error.message || 'Registration failed. Please try again.';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  /**
   * Reset form to initial state
   */
  onReset(): void {
    this.submitted = false;
    this.errorMessage = '';
    this.successMessage = '';
    this.registerForm.reset();
  }

  /**
   * Check if a field is invalid and has been touched or submitted
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }
}
