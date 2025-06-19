// src/services/api.ts - Versión mejorada con mejor manejo de errores
import axios, { AxiosInstance, AxiosError } from 'axios';

const BASE_URL = 'https://tonersst.tfactura.ec/api/method';

export interface Product {
  creation: string;
  name: string; // SKU
  item_name: string;
  image?: string;
  item_group: string;
  marca?: string;
  modified: string;
  impuesto: string;
  visual_web: number;
  imagenes: string[];
  stocks: {
    warehouse: string;
    actual_qty: number;
  }[];
  precios: {
    precio_c: number;
    precio_b: number;
    precio_a: number;
    precio_d: number;
  };
  description?: string;
}

export interface ProductsResponse {
  message: {
    length: number;
    data: Product[];
  };
  type: string;
}

export interface ProductResponse {
  message: Product;
  type: string;
}

export interface ProductFilters {
  lpl?: number; // limit per page
  lps?: number; // limit page start
  oby?: 'modified' | 'creation';
  obyd?: 'asc' | 'desc';
  cat?: string; // category
  marca?: string; // brand
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: BASE_URL,
      timeout: 15000, // Aumentado timeout
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });

    // Interceptor para requests
    this.axiosInstance.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        console.log('Params:', config.params);
        return config;
      },
      (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Interceptor para responses
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        console.error('Response interceptor error:', error.response?.status, error.message);
        return Promise.reject(this.handleApiError(error));
      }
    );
  }

  private handleApiError(error: AxiosError): ApiError {
    if (error.response) {
      // Server responded with error status
      return {
        message: error.response.data?.message || 'Server error occurred',
        status: error.response.status,
        code: error.code
      };
    } else if (error.request) {
      // Request was made but no response received
      return {
        message: 'Network error - please check your connection',
        code: error.code || 'NETWORK_ERROR'
      };
    } else {
      // Something else happened
      return {
        message: error.message || 'An unexpected error occurred',
        code: error.code || 'UNKNOWN_ERROR'
      };
    }
  }

  async getProducts(filters: ProductFilters = {}): Promise<ProductsResponse> {
    try {
      // Validar parámetros
      const validatedFilters = this.validateProductFilters(filters);
      
      console.log('Fetching products with filters:', validatedFilters);
      
      const response = await this.axiosInstance.get<ProductsResponse>(
        '/tfactura_api.get_products',
        { 
          params: validatedFilters,
          // Retry en caso de timeout
          timeout: 10000
        }
      );

      // Validar respuesta
      if (!response.data || !response.data.message) {
        throw new Error('Invalid response format from server');
      }

      console.log(`Successfully fetched ${response.data.message.length} products`);
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error instanceof Error ? error : new Error('Failed to fetch products');
    }
  }

  async getProduct(sku: string): Promise<ProductResponse> {
    try {
      if (!sku || typeof sku !== 'string') {
        throw new Error('Valid SKU is required');
      }

      console.log('Fetching product with SKU:', sku);
      
      const response = await this.axiosInstance.get<ProductResponse>(
        '/tfactura_api.get_product',
        { 
          params: { sku: sku.trim() },
          timeout: 8000
        }
      );

      // Validar respuesta
      if (!response.data || !response.data.message) {
        throw new Error('Product not found or invalid response format');
      }

      console.log('Successfully fetched product:', response.data.message.item_name);
      return response.data;
    } catch (error) {
      console.error(`Error fetching product ${sku}:`, error);
      throw error instanceof Error ? error : new Error(`Failed to fetch product ${sku}`);
    }
  }

  // Método para buscar productos por texto
  async searchProducts(searchTerm: string, filters: ProductFilters = {}): Promise<ProductsResponse> {
    try {
      if (!searchTerm || searchTerm.trim().length < 2) {
        throw new Error('Search term must be at least 2 characters long');
      }

      // Implementar búsqueda usando los filtros disponibles
      // Como la API no tiene búsqueda de texto directo, buscaremos en categorías/marcas
      const searchFilters: ProductFilters = {
        ...filters,
        lpl: filters.lpl || 50, // Más resultados para búsqueda
        lps: filters.lps || 0
      };

      // Si el término parece ser una marca, buscar por marca
      if (searchTerm.match(/^[a-zA-Z]+$/)) {
        searchFilters.marca = searchTerm;
      }

      return await this.getProducts(searchFilters);
    } catch (error) {
      console.error('Error searching products:', error);
      throw error instanceof Error ? error : new Error('Failed to search products');
    }
  }

  // Método para obtener categorías disponibles
  async getCategories(): Promise<string[]> {
    try {
      // Obtener una muestra de productos para extraer categorías
      const response = await this.getProducts({ lpl: 100 });
      const categories = [...new Set(response.message.data.map(p => p.item_group))];
      return categories.filter(Boolean).sort();
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  // Método para obtener marcas disponibles
  async getBrands(): Promise<string[]> {
    try {
      // Obtener una muestra de productos para extraer marcas
      const response = await this.getProducts({ lpl: 100 });
      const brands = [...new Set(response.message.data.map(p => p.marca))];
      return brands.filter(Boolean).sort();
    } catch (error) {
      console.error('Error fetching brands:', error);
      return [];
    }
  }

  private validateProductFilters(filters: ProductFilters): ProductFilters {
    const validated: ProductFilters = {};

    // Validar lpl (limit per page)
    if (filters.lpl !== undefined) {
      validated.lpl = Math.min(Math.max(1, filters.lpl), 100); // Entre 1 y 100
    }

    // Validar lps (limit page start)
    if (filters.lps !== undefined) {
      validated.lps = Math.max(0, filters.lps); // Mínimo 0
    }

    // Validar oby (order by)
    if (filters.oby && ['modified', 'creation'].includes(filters.oby)) {
      validated.oby = filters.oby;
    }

    // Validar obyd (order by direction)
    if (filters.obyd && ['asc', 'desc'].includes(filters.obyd)) {
      validated.obyd = filters.obyd;
    }

    // Validar cat (category)
    if (filters.cat && typeof filters.cat === 'string') {
      validated.cat = filters.cat.trim();
    }

    // Validar marca (brand)
    if (filters.marca && typeof filters.marca === 'string') {
      validated.marca = filters.marca.trim();
    }

    return validated;
  }

  // Método para test de conectividad
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.getProducts({ lpl: 1 });
      return response.message !== undefined;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}

export const apiService = new ApiService();

// Hook personalizado para usar el API service
export const useApiService = () => {
  return {
    getProducts: apiService.getProducts.bind(apiService),
    getProduct: apiService.getProduct.bind(apiService),
    searchProducts: apiService.searchProducts.bind(apiService),
    getCategories: apiService.getCategories.bind(apiService),
    getBrands: apiService.getBrands.bind(apiService),
    testConnection: apiService.testConnection.bind(apiService)
  };
};