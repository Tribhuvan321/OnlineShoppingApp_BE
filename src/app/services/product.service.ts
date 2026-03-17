import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ProductListDto, ProductDto } from '../models/product.model';
import { environment } from '../../environments/environment';

/**
 * Product Service
 * Handles product-related operations - matches backend ProductsController
 */
@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Base API URL - matches backend route api/Products
  private apiUrl = `${environment.apiUrl}/Products`;

  constructor(private http: HttpClient) { }

  /**
   * Get all products - returns ProductDto[]
   * GET /api/Products
   */
  getAllProducts(): Observable<ProductDto[]> {
    return this.http.get<ProductDto[]>(this.apiUrl)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Get product by ID - returns ProductDto
   * GET /api/Products/{id}
   */
  getProductById(id: number): Observable<ProductDto> {
    return this.http.get<ProductDto>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Search products by search term - returns ProductDto[]
   * GET /api/Products/search?searchTerm=term
   */
  searchProducts(searchTerm: string): Observable<ProductDto[]> {
    const params = new HttpParams().set('searchTerm', searchTerm);
    
    return this.http.get<ProductDto[]>(`${this.apiUrl}/search`, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred while fetching products';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = error.error?.message || error.message || errorMessage;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
