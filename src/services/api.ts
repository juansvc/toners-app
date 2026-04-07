// src/services/api.ts - Versión mejorada con todos los parámetros de Tfactura
import AsyncStorage from '@react-native-async-storage/async-storage'
import axios, { type AxiosError, type AxiosInstance } from 'axios'
import { getUserType } from '../utils/validation'

const BASE_URL = 'https://tonersst.tfactura.ec/api/method'

export interface Product {
  creation: string
  name: string // SKU
  item_name: string
  image?: string
  item_group: string // Categoría
  marca?: string // Marca
  modified: string
  impuesto: string
  visual_web: number
  imagenes: string[]
  stocks: {
    warehouse: string
    actual_qty: number | string // ✅ Puede ser número o "Mayor a 20"
  }[]
  precios: {
    priceType: string // ✅ Tipo de precio (ej: 'Normal', 'Promocional')
    precio_venta: number // ✅ Precio de venta actual
    precio_normal: number // ✅ Precio normal (sin descuento)
  }
  description?: string
}

export interface ProductsResponse {
  message: {
    length: number
    data: Product[]
  }
  type: string
}

export interface ProductResponse {
  message: Product
  type: string
}

export interface ProductFilters {
  lpl?: number // Límite de productos por consulta (por defecto 10)
  lps?: number // Inicio de paginación (por defecto 0)
  oby?: 'modified' | 'creation' // Ordenar por (por defecto modified)
  obyd?: 'asc' | 'desc' // Dirección de ordenación (por defecto asc)
  cat?: string // Filtrar por categoría
  marca?: string // Filtrar por marca
}

export interface SearchFilters extends ProductFilters {
  searchTerm?: string
  priceMin?: number
  priceMax?: number
  inStock?: boolean
}

export interface CategoryInfo {
  name: string
  count: number
}

export interface BrandInfo {
  name: string
  count: number
}

export interface ApiError {
  message: string
  status?: number
  code?: string
}

export interface LineItem {
  sku?: string
  total_tax?: string
  product_id: number | string
  parent_name?: string | null
  price: number
  tax_class?: string
  variation_id?: number
  taxes?: { id: number; total: string; subtotal: string }[]
  id?: number
  meta_data?: any[]
  subtotal_tax?: string
  total: number | string
  subtotal?: string | number
  image?: { src: string; id?: string }
  quantity: number
  name: string
}

export interface Order {
  status: string
  line_items: LineItem[]
  name: string // ID del Pedido
  billing: {
    [key: string]: any
  }
  shipping: {
    type?: string;
    total?: number;
    [key: string]: any;
  }
  date_created: string
  date_updated?: string
  total: number
  cliente: string | null
  tipo: string
  payment_method?: string
  payment_method_title?: string
  payment_method_info?: string
  status_reason?: string
}

export interface OrdersResponse {
  message: Order[]
}

export interface Banner {
  id?: string
  image: string
  target: 'category' | 'product' | 'brand' | 'search'
  targetId: string
  title?: string
}

export interface HomeConfig {
  banners: Banner[]
  subanners: Banner[]
}

export interface HomeConfigResponse {
  message: HomeConfig
}

class TfacturaApiService {
  private axiosInstance: AxiosInstance

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    })

    // Interceptor para requests
    this.axiosInstance.interceptors.request.use(
      config => {
        console.log(
          `🌐 Tfactura API Request: ${config.method?.toUpperCase()} ${config.url}`,
        )
        console.log('📋 Params:', config.params)
        return config
      },
      error => {
        console.error('❌ Request interceptor error:', error)
        return Promise.reject(error)
      },
    )

    // Interceptor para responses
    this.axiosInstance.interceptors.response.use(
      response => {
        console.log(
          `✅ Tfactura API Response: ${response.status} ${response.config.url}`,
        )
        return response
      },
      (error: AxiosError) => {
        console.error(
          '❌ Tfactura API Error:',
          error.response?.status,
          error.message,
        )
        return Promise.reject(this.handleApiError(error))
      },
    )
  }

  private handleApiError(error: AxiosError): ApiError {
    if (error.response) {
      const data = error.response.data as any
      return {
        message: data?.message || 'Error del servidor Tfactura',
        status: error.response.status,
        code: error.code,
      }
    } else if (error.request) {
      return {
        message: 'Error de conexión con Tfactura - verifica tu conexión',
        code: error.code || 'NETWORK_ERROR',
      }
    } else {
      return {
        message: error.message || 'Error inesperado al conectar con Tfactura',
        code: error.code || 'UNKNOWN_ERROR',
      }
    }
  }

  // Obtener configuración del home (banners y subanners)
  async getHomeConfig(): Promise<HomeConfigResponse> {
    try {
      console.log('🏠 Fetching home config...')
      const response = await this.axiosInstance.get<HomeConfigResponse>(
        '/tfactura_api.home_config',
      )
      return response.data
    } catch (error) {
      console.error('❌ Error fetching home config:', error)
      throw error instanceof Error ? error : new Error('Failed to fetch home config')
    }
  }

  // Obtener productos con todos los parámetros soportados por Tfactura
  async getProducts(filters: ProductFilters = {}): Promise<ProductsResponse> {
    try {
      const validatedFilters = this.validateProductFilters(filters)

      console.log('🔍 Fetching products with filters:', validatedFilters)

      const response = await this.axiosInstance.get<ProductsResponse>(
        '/tfactura_api.get_products',
        {
          params: validatedFilters,
          timeout: 10000,
        },
      )

      if (!response.data || !response.data.message) {
        throw new Error('Formato de respuesta inválido desde Tfactura')
      }

      // Ya no filtramos productos sin stock
      console.log(
        `✅ Successfully fetched ${response.data.message.length} products from Tfactura`,
      )

      // Devolver con la estructura correcta
      return response.data
    } catch (error) {
      console.error('❌ Error fetching products from Tfactura:', error)
      throw error instanceof Error
        ? error
        : new Error('Failed to fetch products from Tfactura')
    }
  }

  async getOrders(): Promise<Order[]> {
    try {
      const token = await AsyncStorage.getItem('userToken')

      if (!token) {
        throw new Error(
          'No se encontró token de usuario. Inicia sesión nuevamente.',
        )
      }

      console.log('🛒 Fetching user orders...')

      const response = await this.axiosInstance.get<any>(
        '/tfactura_api.cuenta_usuario.get_pedidos',
        {
          headers: {
            tk: token,
            'Cache-Control': 'no-cache', // ✅ Evita caché en el cliente
            Pragma: 'no-cache',
          },
          params: {
            _t: new Date().getTime(), // ✅ Rompe caché del dispositivo móvil
          }
        },
      )

      let resultData = response.data
      if (typeof resultData === 'string') {
        try {
          // A veces la respuesta puede venir como string aunque sea JSON
          resultData = JSON.parse(resultData.trim())
        } catch (e) {
          console.error('Error parseando JSON:', e)
        }
      }

      // ✅ Si la API devuelve un objeto vacío, significa 0 pedidos
      if (
        resultData &&
        typeof resultData === 'object' &&
        !Array.isArray(resultData) &&
        Object.keys(resultData).length === 0
      ) {
        console.log('✅ API retornó objeto vacío {}. Asumimos 0 pedidos.');
        return [] as Order[];
      }

      if (!resultData || typeof resultData !== 'object' || !resultData.message) {
        console.error('RESPUESTA API INVÁLIDA:', JSON.stringify(resultData))
        throw new Error('Formato de respuesta inválido para los pedidos')
      }

      const orders = Array.isArray(resultData.message)
        ? resultData.message
        : [resultData.message]

      console.log(
        `✅ Successfully fetched ${orders.length} orders`,
      )
      return orders as Order[]
    } catch (error) {
      console.error('❌ Error fetching orders:', error)
      throw error instanceof Error ? error : new Error('Failed to fetch orders')
    }
  }

  // Obtener producto individual por SKU
  async getProduct(sku: string): Promise<ProductResponse> {
    try {
      if (!sku || typeof sku !== 'string') {
        throw new Error('SKU válido es requerido')
      }

      console.log('🔍 Fetching product with SKU:', sku)

      const response = await this.axiosInstance.get<ProductResponse>(
        '/tfactura_api.get_product',
        {
          params: { sku: sku.trim() },
          timeout: 8000,
        },
      )

      if (!response.data || !response.data.message) {
        throw new Error('Producto no encontrado en Tfactura')
      }

      console.log(
        '✅ Successfully fetched product:',
        response.data.message.item_name,
      )
      return response.data
    } catch (error) {
      console.error(`❌ Error fetching product ${sku} from Tfactura:`, error)
      throw error instanceof Error
        ? error
        : new Error(`Failed to fetch product ${sku} from Tfactura`)
    }
  }

  // Búsqueda avanzada de productos
  async searchProducts(
    searchFilters: SearchFilters,
  ): Promise<ProductsResponse> {
    try {
      const { searchTerm, priceMin, priceMax, inStock, ...filters } =
        searchFilters

      // Verificar si es búsqueda por marca
      if (searchTerm?.startsWith('marca:')) {
        const marca = searchTerm.replace('marca:', '').trim()
        console.log('🏷️ Searching by brand:', marca)

        const response = await this.getProducts({ ...filters, marca })

        let products = response.message.data

        // Aplicar filtros adicionales localmente
        if (priceMin !== undefined || priceMax !== undefined) {
          products = products.filter(product => {
            const price = product.precios?.precio_venta || 0
            return (
              (priceMin === undefined || price >= priceMin) &&
              (priceMax === undefined || price <= priceMax)
            )
          })
        }

        console.log(`✅ Brand search found ${products.length} products`)
        return {
          ...response,
          message: {
            ...response.message,
            data: products,
            length: products.length,
          },
        }
      }

      // Si hay texto de búsqueda, usar la nueva API search_product
      if (searchTerm && searchTerm.trim().length >= 2) {
        console.log('🔍 Using new search_product API with:', searchTerm)

        const searchParams = {
          texto: searchTerm.trim(),
          ...filters,
        }

        const response = await this.axiosInstance.get<ProductsResponse>(
          '/tfactura_api.search_product',
          {
            params: searchParams,
            timeout: 10000,
          },
        )

        if (!response.data || !response.data.message) {
          throw new Error('Formato de respuesta inválido desde Tfactura')
        }

        let products = response.data.message.data

        // Aplicar filtros adicionales localmente
        if (priceMin !== undefined || priceMax !== undefined) {
          products = products.filter(product => {
            const price = product.precios?.precio_venta || 0
            return (
              (priceMin === undefined || price >= priceMin) &&
              (priceMax === undefined || price <= priceMax)
            )
          })
        }

        if (inStock) {
          products = products.filter(product => {
            const totalStock =
              product.stocks?.reduce((total, stock) => {
                const qty =
                  typeof stock.actual_qty === 'string'
                    ? parseFloat(stock.actual_qty) || 0
                    : stock.actual_qty
                return total + qty
              }, 0) || 0
            return totalStock > 0
          })
        }

        console.log(`✅ Search found ${products.length} products`)
        return {
          ...response.data,
          message: {
            ...response.data.message,
            data: products,
            length: products.length,
          },
        }
      }

      // Si no hay texto de búsqueda, usar método original con filtros
      const searchParams = { ...filters }

      console.log('🔍 Searching products with filters:', searchParams)

      const response = await this.getProducts(searchParams)

      // Filtrar resultados adicionales localmente si es necesario
      let products = response.message.data

      if (priceMin !== undefined || priceMax !== undefined) {
        products = products.filter(product => {
          const price = product.precios?.precio_venta || 0
          return (
            (priceMin === undefined || price >= priceMin) &&
            (priceMax === undefined || price <= priceMax)
          )
        })
      }

      if (inStock) {
        products = products.filter(product => {
          const totalStock =
            product.stocks?.reduce((total, stock) => {
              const qty =
                typeof stock.actual_qty === 'string'
                  ? parseFloat(stock.actual_qty) || 0
                  : stock.actual_qty
              return total + qty
            }, 0) || 0
          return totalStock > 0
        })
      }

      return {
        ...response,
        message: {
          ...response.message,
          data: products,
          length: products.length,
        },
      }
    } catch (error) {
      console.error('❌ Error searching products:', error)
      throw error instanceof Error
        ? error
        : new Error('Failed to search products')
    }
  }

  async getCategories(): Promise<CategoryInfo[]> {
    try {
      console.log('📁 Fetching categories from Tfactura...')

      // Obtener productos para ver todas las categorías
      const validatedFilters = this.validateProductFilters({ lpl: 50 })

      const response = await this.axiosInstance.get<ProductsResponse>(
        '/tfactura_api.get_products',
        {
          params: validatedFilters,
          timeout: 10000,
        },
      )

      if (!response.data || !response.data.message) {
        throw new Error('Formato de respuesta inválido desde Tfactura')
      }

      // USAR TODOS LOS PRODUCTOS para obtener categorías
      const allProducts = response.data.message.data

      const categoryMap = new Map<string, number>()

      // Contar productos por categoría
      allProducts.forEach(product => {
        if (product.item_group) {
          const count = categoryMap.get(product.item_group) || 0
          categoryMap.set(product.item_group, count + 1)
        }
      })

      const categories = Array.from(categoryMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name))

      console.log(`✅ Found ${categories.length} categories`)
      console.log(
        '📁 Categories:',
        categories.map(cat => `${cat.name} (${cat.count})`),
      )

      return categories
    } catch (error) {
      console.error('❌ Error fetching categories:', error)
      return []
    }
  }

  // Obtener marcas disponibles con conteos
  async getBrands(): Promise<BrandInfo[]> {
    try {
      console.log('🏷️ Fetching brands from Tfactura...')

      // Obtener productos para ver todas las marcas
      const response = await this.axiosInstance.get<ProductsResponse>(
        '/tfactura_api.get_products',
        {
          params: { lpl: 20 }, // Obtener muchos productos
          timeout: 10000,
        },
      )

      if (!response.data || !response.data.message) {
        throw new Error('Formato de respuesta inválido desde Tfactura')
      }

      // USAR TODOS LOS PRODUCTOS para obtener marcas
      const allProducts = response.data.message.data

      console.log('🏷️ DEBUG - Total products fetched:', allProducts.length)

      const brandMap = new Map<string, number>()

      // Contar todas las marcas
      allProducts.forEach(product => {
        if (product.marca?.trim()) {
          const count = brandMap.get(product.marca) || 0
          brandMap.set(product.marca, count + 1)
        }
      })

      const brands = Array.from(brandMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name))

      console.log(
        `✅ Found ${brands.length} brands:`,
        brands.map(b => `${b.name} (${b.count})`),
      )
      return brands
    } catch (error) {
      console.error('❌ Error fetching brands:', error)
      return []
    }
  }

  // Obtener productos por categoría específica
  async getProductsByCategory(
    category: string,
    filters: Omit<ProductFilters, 'cat'> = {},
  ): Promise<ProductsResponse> {
    return this.getProducts({ ...filters, cat: category })
  }

  // Obtener productos por marca específica
  async getProductsByBrand(
    brand: string,
    filters: Omit<ProductFilters, 'marca'> = {},
  ): Promise<ProductsResponse> {
    return this.getProducts({ ...filters, marca: brand })
  }

  // Obtener productos relacionados/similares
  async getRelatedProducts(
    product: Product,
    limit: number = 10,
  ): Promise<Product[]> {
    try {
      console.log(`🔗 Finding related products for: ${product.item_name}`)

      // Buscar productos de la misma categoría o marca
      const [categoryProducts, brandProducts] = await Promise.all([
        product.item_group
          ? this.getProductsByCategory(product.item_group, { lpl: limit * 2 })
          : null,
        product.marca
          ? this.getProductsByBrand(product.marca, { lpl: limit * 2 })
          : null,
      ])

      const relatedProducts = new Map<string, Product>()

        // Agregar productos de la misma categoría
        ; (categoryProducts?.message?.data || []).forEach(p => {
          if (p.name !== product.name) {
            relatedProducts.set(p.name, p)
          }
        })

        // Agregar productos de la misma marca
        ; (brandProducts?.message?.data || []).forEach(p => {
          if (p.name !== product.name) {
            relatedProducts.set(p.name, p)
          }
        })

      const result = Array.from(relatedProducts.values()).slice(0, limit)
      console.log(`✅ Found ${result.length} related products`)

      return result
    } catch (error) {
      console.error('❌ Error fetching related products:', error)
      return []
    }
  }

  private validateProductFilters(filters: ProductFilters): ProductFilters {
    const validated: ProductFilters = {}

    if (filters.lpl !== undefined) {
      validated.lpl = Math.min(Math.max(1, filters.lpl), 20)
    }

    if (filters.lps !== undefined) {
      validated.lps = Math.max(0, filters.lps)
    }

    if (filters.oby && ['modified', 'creation'].includes(filters.oby)) {
      validated.oby = filters.oby
    }

    if (filters.obyd && ['asc', 'desc'].includes(filters.obyd)) {
      validated.obyd = filters.obyd
    }

    if (filters.cat && typeof filters.cat === 'string') {
      validated.cat = filters.cat.trim()
    }

    if (filters.marca && typeof filters.marca === 'string') {
      validated.marca = filters.marca.trim()
    }

    return validated
  }

  // Test de conectividad con Tfactura
  async testConnection(): Promise<boolean> {
    try {
      console.log('🧪 Testing connection to Tfactura API...')
      const response = await this.getProducts({ lpl: 1 })
      const isConnected = response.message !== undefined
      console.log(
        isConnected
          ? '✅ Tfactura connection successful'
          : '❌ Tfactura connection failed',
      )
      return isConnected
    } catch (error) {
      console.error('❌ Tfactura connection test failed:', error)
      return false
    }
  }

  // Obtener estadísticas de la API
  async getApiStats(): Promise<{
    totalProducts: number
    totalCategories: number
    totalBrands: number
    lastUpdate: string
  }> {
    try {
      const [products, categories, brands] = await Promise.all([
        this.getProducts({ lpl: 1 }),
        this.getCategories(),
        this.getBrands(),
      ])

      return {
        totalProducts: products.message.length,
        totalCategories: categories.length,
        totalBrands: brands.length,
        lastUpdate: new Date().toISOString(),
      }
    } catch (error) {
      console.error('❌ Error getting API stats:', error)
      return {
        totalProducts: 0,
        totalCategories: 0,
        totalBrands: 0,
        lastUpdate: new Date().toISOString(),
      }
    }
  }

  // Actualizar o crear direcciones
  async updateAddress(addressData: {
    city: string
    phone: string
    address_1: string
    email: string
    postcode: string
  }): Promise<any> {
    try {
      const token = await AsyncStorage.getItem('userToken')
      if (!token) {
        throw new Error('No hay token de autenticación')
      }

      const payload = {
        Shipping: {
          city: addressData.city,
          country: 'EC',
          phone: addressData.phone,
          state: 'EC-L',
          address_1: addressData.address_1,
          address_2: 'Loja',
          email: addressData.email,
          postcode: addressData.postcode,
        },
        Billing: {
          city: addressData.city,
          country: 'EC',
          phone: addressData.phone,
          state: 'EC-L',
          address_1: addressData.address_1,
          address_2: '',
          email: addressData.email,
          postcode: addressData.postcode,
        },
      }

      console.log('📤 Updating address with payload:', payload)

      const response = await this.axiosInstance.post(
        '/tfactura_api.direcciones',
        payload,
        {
          headers: {
            tk: token,
          },
        },
      )

      console.log('✅ Address updated successfully:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error updating address:', error)
      throw error
    }
  }

  // Obtener información del usuario actual
  async getMe(): Promise<{
    type_document: string
    name: string
    mobile: string
    phone: string
    street: string
    email: string
    tax_id: string
    ciudad: string
    codigo_postal: string
    referencia: string
  }> {
    try {
      const token = await AsyncStorage.getItem('userToken')
      if (!token) {
        throw new Error('No hay token de autenticación')
      }

      const response = await this.axiosInstance.get(
        '/tfactura_api.cuenta_usuario.get_me',
        {
          headers: {
            tk: token,
          },
        },
      )

      return response.data.message
    } catch (error) {
      console.error('❌ Error getting user info:', error)
      throw error
    }
  }

  // Actualizar información del usuario
  async updateMe(userData: {
    type_document?: string
    name?: string
    mobile?: string
    phone?: string
    street?: string
    email?: string
    tax_id?: string
    ciudad?: string
    codigo_postal?: string
    referencia?: string
  }): Promise<any> {
    try {
      const token = await AsyncStorage.getItem('userToken')
      if (!token) {
        throw new Error('No hay token de autenticación')
      }

      console.log('📤 Updating user info:', userData)

      // Using POST to update_me endpoint as requested
      const response = await this.axiosInstance.post(
        '/tfactura_api.cuenta_usuario.update_me',
        userData,
        {
          headers: {
            tk: token,
          },
        },
      )

      console.log('✅ User info updated:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error updating user info:', error)
      throw error
    }
  }

  // Eliminar cuenta
  async deleteAccount(motivo: string): Promise<any> {
    try {
      const token = await AsyncStorage.getItem('userToken')
      if (!token) {
        throw new Error('No hay token de autenticación')
      }

      console.log('🗑️ Deleting account with reason:', motivo)

      const response = await this.axiosInstance.post(
        '/tfactura_api.cuenta_usuario.delete',
        { motivo },
        {
          headers: {
            tk: token,
          },
        },
      )

      console.log('✅ Account deleted:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error deleting account:', error)
      throw error
    }
  }

  // Obtener marcas de una categoría
  // Recuperar contraseña (envía correo con temporal)
  async lostPassword(user: string): Promise<{ message: string }> {
    try {
      const tipo = getUserType(user)
      console.log('🔑 Requesting password reset for:', user, 'Type:', tipo)
      const response = await this.axiosInstance.get<{ message: string }>(
        '/tfactura_api.cuenta_usuario.lost_password',
        { params: { iduser: user, tipo } },
      )
      return response.data
    } catch (error) {
      console.error('❌ Error requesting password reset:', error)
      throw error
    }
  }

  // Cambiar contraseña (usando token, o sesión iniciada)
  async changePassword(
    actual: string,
    newpass: string,
    token?: string,
  ): Promise<{ message: string }> {
    try {
      console.log('🔐 Changing password...')

      const headers: any = {}
      if (token) {
        headers.tk = token
      } else {
        // Try getting from storage if not provided
        const storedToken = await AsyncStorage.getItem('userToken')
        if (storedToken) headers.tk = storedToken
      }

      const response = await this.axiosInstance.post<{ message: string }>(
        '/tfactura_api.cuenta_usuario.change_password',
        { actual, newpass },
        { headers },
      )
      return response.data
    } catch (error) {
      console.error('❌ Error changing password:', error)
      throw error
    }
  }

  async getCategoryThree(fparent: string): Promise<string[]> {
    try {
      console.log('🏷️ Fetching category brands for:', fparent)

      const response = await this.axiosInstance.get<{
        message: { marcas: string[] }[]
      }>('/tfactura_api.get_category_three', {
        params: { fparent },
        timeout: 8000,
      })

      if (
        !response.data ||
        !response.data.message ||
        response.data.message.length === 0
      ) {
        return []
      }

      // Extract brands from the first item in the message array
      const brands = response.data.message[0].marcas || []
      console.log(`✅ Found ${brands.length} brands for category ${fparent}`)
      return brands
    } catch (error) {
      console.error(`❌ Error fetching category brands for ${fparent}:`, error)
      return []
    }
  }

  async getHomeConfig(): Promise<HomeConfig> {
    try {
      console.log('🖼️ Fetching home config from Tfactura...')

      const response = await this.axiosInstance.get<HomeConfigResponse>(
        '/tfactura_api.home_config',
        {
          timeout: 8000,
        },
      )

      if (!response.data || !response.data.message) {
        console.warn('⚠️ No home config found or invalid response format')
        return { banners: [], subanners: [] }
      }

      const config = response.data.message
      console.log(
        `✅ Found ${config.banners?.length || 0} banners and ${config.subanners?.length || 0} subanners`,
      )
      return config
    } catch (error) {
      console.error('❌ Error fetching home config:', error)
      return { banners: [], subanners: [] }
    }
  }
}

export const tfacturaApiService = new TfacturaApiService()

// Hook para usar la API de Tfactura
export const useTfacturaApi = () => {
  return {
    getProducts: tfacturaApiService.getProducts.bind(tfacturaApiService),
    getProduct: tfacturaApiService.getProduct.bind(tfacturaApiService),
    searchProducts: tfacturaApiService.searchProducts.bind(tfacturaApiService),
    getCategories: tfacturaApiService.getCategories.bind(tfacturaApiService),
    getBrands: tfacturaApiService.getBrands.bind(tfacturaApiService),
    getProductsByCategory:
      tfacturaApiService.getProductsByCategory.bind(tfacturaApiService),
    getProductsByBrand:
      tfacturaApiService.getProductsByBrand.bind(tfacturaApiService),
    getRelatedProducts:
      tfacturaApiService.getRelatedProducts.bind(tfacturaApiService),
    testConnection: tfacturaApiService.testConnection.bind(tfacturaApiService),
    getApiStats: tfacturaApiService.getApiStats.bind(tfacturaApiService),
    updateAddress: tfacturaApiService.updateAddress.bind(tfacturaApiService),
    lostPassword: tfacturaApiService.lostPassword.bind(tfacturaApiService),
    changePassword: tfacturaApiService.changePassword.bind(tfacturaApiService),
    updateMe: tfacturaApiService.updateMe.bind(tfacturaApiService),
    getMe: tfacturaApiService.getMe.bind(tfacturaApiService),
    deleteAccount: tfacturaApiService.deleteAccount.bind(tfacturaApiService),
    getHomeConfig: tfacturaApiService.getHomeConfig.bind(tfacturaApiService),
  }
}

// Re-export para compatibilidad
export const apiService = tfacturaApiService
