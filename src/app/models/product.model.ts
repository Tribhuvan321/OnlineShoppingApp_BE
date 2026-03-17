/**
 * Product List DTO - matches backend ProductListDto
 * Backend returns camelCase (ASP.NET Core default JSON serialization)
 */
export interface ProductListDto {
  productID: number;      // Backend returns camelCase
  productName: string;    // Backend returns camelCase
  productUrl?: string;    // Backend returns camelCase - image URL
}

/**
 * Product DTO - matches backend ProductDto
 * Backend returns camelCase (ASP.NET Core default JSON serialization)
 */
export interface ProductDto {
  productID: number;
  productName: string;
  description?: string;
  categoryID: number;
  categoryName: string;
  price: number;
  availableQuantity: number;
  productUrl?: string;
}
