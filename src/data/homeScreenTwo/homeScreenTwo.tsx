import { useQuery } from '@tanstack/react-query'
import { apiService } from '../../services/api'

// Hook personalizado para obtener productos de la API real
export const useProducts = (filters = {}) => {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => apiService.getProducts(filters),
    select: data => {
      // Transformar datos de la API a formato esperado por MidoExpo
      return data.message.data.map(product => ({
        id: product.name, // SKU como ID
        productName: `Toners P ${product.item_name}`,
        price: `$${product.precios.precio_a.toFixed(2)}`,
        image: product.image,
        category: product.item_group,
        brand: product.marca,
        description: product.description,
        rating: 4.5, // Valor por defecto hasta tener ratings reales
        discount: '0%', // Valor por defecto
        stock: product.stocks.reduce(
          (total, stock) => total + stock.actual_qty,
          0,
        ),
        // Mantener estructura compatible con MidoExpo
        originalData: product, // Datos originales para funciones específicas
      }))
    },
  })
}

// Hook para categorías (extraer de productos)
export const useCategories = () => {
  const { data: products } = useProducts()

  const categories = products ? [...new Set(products.map(p => p.category))] : []

  return {
    data: categories.map(category => ({
      id: category,
      categoryName: category,
      image: 'https://via.placeholder.com/150', // Imagen por defecto
      productCount: products?.filter(p => p.category === category).length || 0,
    })),
  }
}

// Mantener compatibilidad con datos existentes de MidoExpo
export const transformProductForMidoExpo = (apiProduct: any) => ({
  id: apiProduct.name,
  image: apiProduct.image || 'https://via.placeholder.com/150',
  productName: apiProduct.item_name,
  price: `$${apiProduct.precios.precio_a.toFixed(2)}`,
  originalPrice: `$${apiProduct.precios.precio_d.toFixed(2)}`,
  discount:
    Math.round(
      ((apiProduct.precios.precio_d - apiProduct.precios.precio_a) /
        apiProduct.precios.precio_d) *
        100,
    ) + '%',
  rating: 4.5,
  numReviews: '(250)',
  isFavorite: false,
  category: apiProduct.item_group,
  brand: apiProduct.marca,
  description: apiProduct.description,
  stock: apiProduct.stocks.reduce(
    (total: number, stock: any) => total + stock.actual_qty,
    0,
  ),
  images: apiProduct.imagenes,
  // Datos originales para referencia
  __original: apiProduct,
})
