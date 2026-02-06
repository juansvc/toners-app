import axios, { type AxiosInstance } from 'axios'

const BASE_URL = 'https://tonersst.tfactura.ec/api/method'

export interface CategoryNode {
  id?: string
  name: string
  is_group: number // 1 = tiene subcategorías, 0 = categoría final
  parent_item_group?: string
  parent?: string
  subs?: CategoryNode[] // Deprecated, use children
  children?: CategoryNode[]
  icon?: string
  image?: string
  description?: string
  product_count?: number
  level?: number
  iconFamily?: string // Added for Expo Icon support from API
  iconName?: string   // Added for Expo Icon support from API
}

export interface CategoryTreeResponse {
  message: CategoryNode[] | any
  type: string
}

class TfacturaCategoriesService {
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

    // Interceptors para debugging
    this.axiosInstance.interceptors.request.use(
      config => {
        console.log(
          `🌳 Categories API Request: ${config.method?.toUpperCase()} ${config.url}`,
        )
        console.log('📋 Params:', config.params)
        return config
      },
      error => {
        console.error('❌ Categories request error:', error)
        return Promise.reject(error)
      },
    )

    this.axiosInstance.interceptors.response.use(
      response => {
        console.log(`✅ Categories API Response: ${response.status}`)
        console.log('📦 Response data structure:', Object.keys(response.data))
        console.log('📄 Full response:', JSON.stringify(response.data, null, 2))
        return response
      },
      error => {
        console.error('❌ Categories response error:', error)
        return Promise.reject(error)
      },
    )
  }

  // Obtener árbol completo de categorías
  async getCategoryTree(fparent?: string): Promise<CategoryTreeResponse> {
    try {
      console.log(
        '🌳 Fetching category tree...',
        fparent ? `with parent: ${fparent}` : 'full tree',
      )

      const params: any = {}
      if (fparent) {
        params.fparent = fparent
      }

      const response = await this.axiosInstance.get<CategoryTreeResponse>(
        '/tfactura_api.get_category_three',
        { params },
      )

      if (!response.data) {
        throw new Error('Invalid response format from categories API')
      }

      console.log('✅ Successfully fetched category tree')
      return response.data
    } catch (error) {
      console.error('❌ Error fetching category tree:', error)
      throw error instanceof Error
        ? error
        : new Error('Failed to fetch category tree')
    }
  }

  // Procesar respuesta cruda en estructura de árbol
  processRawCategories(rawData: any): CategoryNode[] {
    try {
      console.log(
        '🔄 Processing raw categories:',
        typeof rawData,
        Array.isArray(rawData),
      )

      // La respuesta puede venir en diferentes formatos, vamos a manejar varios casos
      let categories: any[] = []

      if (Array.isArray(rawData)) {
        categories = rawData
      } else if (rawData.message && Array.isArray(rawData.message)) {
        categories = rawData.message
      } else if (rawData.data && Array.isArray(rawData.data)) {
        categories = rawData.data
      } else if (typeof rawData === 'object') {
        // Si es un objeto, puede ser que las categorías estén como propiedades
        categories = Object.values(rawData)
      }

      console.log(`🔢 Found ${categories.length} categories to process`)

      return categories.map((cat, index) =>
        this.normalizeCategoryNode(cat, index),
      )
    } catch (error) {
      console.error('❌ Error processing categories:', error)
      return []
    }
  }

  // Normalizar un nodo de categoría
  private normalizeCategoryNode(rawCategory: any, index: number): CategoryNode {
    // Intentar extraer datos de diferentes posibles estructuras
    const name =
      rawCategory.name ||
      rawCategory.category_name ||
      rawCategory.item_group ||
      rawCategory.title ||
      `Category ${index + 1}`

    const node: CategoryNode = {
      id: rawCategory.id || rawCategory.name || `cat_${index}`,
      name: name,
      parent:
        rawCategory.parent ||
        rawCategory.parent_category ||
        rawCategory.parent_item_group,
      is_group: rawCategory.is_group ?? 0,
      level: rawCategory.level || 0,
      product_count: rawCategory.product_count || rawCategory.count || 0,
      description: rawCategory.description,
      image: rawCategory.image,
      icon: rawCategory.icon || rawCategory.icono,
      iconFamily: rawCategory.iconFamily, // Map from API
      iconName: rawCategory.iconName,     // Map from API
      children: [],
    }

    // Si tiene hijos (subs o children), procesarlos recursivamente
    const childrenData = rawCategory.subs || rawCategory.children
    if (childrenData && Array.isArray(childrenData)) {
      node.children = childrenData.map((child: any, childIndex: number) =>
        this.normalizeCategoryNode(child, childIndex),
      )
    }

    return node
  }

  // Convertir lista plana en árbol jerárquico
  buildCategoryTree(flatCategories: CategoryNode[]): CategoryNode[] {
    const categoryMap = new Map<string, CategoryNode>()
    const rootCategories: CategoryNode[] = []

    // Crear mapa de categorías
    flatCategories.forEach(category => {
      categoryMap.set(category.id!, category)
      category.children = []
    })

    // Construir relaciones padre-hijo
    flatCategories.forEach(category => {
      if (category.parent && categoryMap.has(category.parent)) {
        const parent = categoryMap.get(category.parent)!
        parent.children!.push(category)
      } else {
        // Es una categoría raíz
        rootCategories.push(category)
      }
    })

    return rootCategories
  }

  // Buscar categorías por nombre
  searchCategories(
    categories: CategoryNode[],
    searchTerm: string,
  ): CategoryNode[] {
    const results: CategoryNode[] = []
    const term = searchTerm.toLowerCase()

    const searchRecursive = (cats: CategoryNode[]) => {
      cats.forEach(category => {
        if (category.name.toLowerCase().includes(term)) {
          results.push(category)
        }
        if (category.children && category.children.length > 0) {
          searchRecursive(category.children)
        }
      })
    }

    searchRecursive(categories)
    return results
  }

  // Obtener ruta de breadcrumbs para una categoría
  getCategoryPath(
    categories: CategoryNode[],
    targetCategoryId: string,
  ): CategoryNode[] {
    const path: CategoryNode[] = []

    const findPath = (
      cats: CategoryNode[],
      currentPath: CategoryNode[],
    ): boolean => {
      for (const category of cats) {
        const newPath = [...currentPath, category]

        if (category.id === targetCategoryId) {
          path.push(...newPath)
          return true
        }

        if (category.children && category.children.length > 0) {
          if (findPath(category.children, newPath)) {
            return true
          }
        }
      }
      return false
    }

    findPath(categories, [])
    return path
  }

  // Test de conectividad
  async testConnection(): Promise<boolean> {
    try {
      console.log('🧪 Testing categories API connection...')
      const response = await this.getCategoryTree()
      const hasData = response.message !== undefined
      console.log(
        hasData
          ? '✅ Categories API connection successful'
          : '❌ Categories API connection failed',
      )
      return hasData
    } catch (error) {
      console.error('❌ Categories API connection test failed:', error)
      return false
    }
  }
}

export const tfacturaCategoriesService = new TfacturaCategoriesService()

// Hook para usar el servicio de categorías
export const useTfacturaCategories = () => {
  return {
    getCategoryTree: tfacturaCategoriesService.getCategoryTree.bind(
      tfacturaCategoriesService,
    ),
    processRawCategories: tfacturaCategoriesService.processRawCategories.bind(
      tfacturaCategoriesService,
    ),
    buildCategoryTree: tfacturaCategoriesService.buildCategoryTree.bind(
      tfacturaCategoriesService,
    ),
    searchCategories: tfacturaCategoriesService.searchCategories.bind(
      tfacturaCategoriesService,
    ),
    getCategoryPath: tfacturaCategoriesService.getCategoryPath.bind(
      tfacturaCategoriesService,
    ),
    testConnection: tfacturaCategoriesService.testConnection.bind(
      tfacturaCategoriesService,
    ),
  }
}
