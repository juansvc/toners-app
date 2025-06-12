import axios from 'axios';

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

export interface ProductFilters {
  lpl?: number; // limit per page
  lps?: number; // limit page start
  oby?: 'modified' | 'creation';
  obyd?: 'asc' | 'desc';
  cat?: string; // category
  marca?: string; // brand
}

class ApiService {
  private axiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getProducts(filters: ProductFilters = {}): Promise<ProductsResponse> {
    try {
      const response = await this.axiosInstance.get<ProductsResponse>(
        '/tfactura_api.get_products',
        { params: filters }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch products: ${error}`);
    }
  }

  async getProduct(sku: string): Promise<{ message: Product }> {
    try {
      const response = await this.axiosInstance.get(
        '/tfactura_api.get_product',
        { params: { sku } }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch product ${sku}: ${error}`);
    }
  }
}

export const apiService = new ApiService();
