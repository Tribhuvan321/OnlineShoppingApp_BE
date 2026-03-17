import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { User, RegisterRequest, LoginRequest, AuthResponse } from '../models/user.model';
import { environment } from '../../environments/environment';

/**
 * Authentication Service
 * Handles user registration, login, logout, and authentication state management
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Base API URL - configured from environment
  private apiUrl = `${environment.apiUrl}/User`;  // Matches UserController
  
  // BehaviorSubject to track current user state
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(private http: HttpClient) {
    // Initialize user from localStorage if available
    const storedUser = localStorage.getItem('currentUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  /**
   * Get the current user value
   */
  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return !!this.currentUserValue;
  }

  /**
   * Register a new user
   * @param request - Registration data
   */
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<any>(`${this.apiUrl}/register`, request, { withCredentials: true })
      .pipe(
        tap(response => {
          console.log('Full Register Response:', response);
          console.log('Response keys:', Object.keys(response));
          
          // Backend returns: { message: "...", user: { UserID, Name, Email, Mobile } }
          let user = response.user;
          
          // Fallback: if user is not nested, the response itself might be the user
          if (!user && response.UserID) {
            console.log('Response is the user object directly');
            user = response;
          }
          
          console.log('User object:', user);
          console.log('userID:', user?.userID);
          
          if (!user || !user.userID) {
            console.error('ERROR: userID missing in register response');
            console.error('Full response:', JSON.stringify(response, null, 2));
          }
          
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Login user
   * @param request - Login credentials
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<any>(`${this.apiUrl}/login`, request, { withCredentials: true })
      .pipe(
        tap(response => {
          console.log('Full Login Response:', response);
          console.log('Response type:', typeof response);
          console.log('Response keys:', Object.keys(response));
          
          // Backend returns: { message: "...", user: { UserID, Name, Email, Mobile } }
          let user = response.user;
          
          // Fallback: if user is not nested, the response itself might be the user
          if (!user && response.UserID) {
            console.log('Response is the user object directly');
            user = response;
          }
          
          console.log('User object:', user);
          console.log('userID value:', user?.userID);
          console.log('userID type:', typeof user?.userID);
          
          if (!user) {
            console.error('ERROR: No user found in response!');
            throw new Error('Invalid response: user data not found');
          }
          
          if (!user.userID) {
            console.error('ERROR: userID is missing!');
            console.error('User object received:', JSON.stringify(user, null, 2));
          }
          
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Logout current user
   */
  logout(): void {
    // Remove user from local storage and update current user
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  /**
   * Handle HTTP errors
   * @param error - HTTP error response
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = error.error?.message || error.message || errorMessage;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
