// src/hooks/useSharedProducts.ts
import { useQuery } from '@tanstack/react-query'
import { tfacturaApiService } from '@src/services/api'
import { useMemo } from 'react'

// Hook compartido para obtener productos
export const useSharedProducts = () => {
  const query = useQuery({
    queryKey: ['shared-all-products'],
    queryFn: () => {
      const filters = { 
        lpl: 20, // Reducido para evitar timeouts
        lps: 0,
        oby: "modified" as const,
        obyd: "desc" as const
      }
      return tfacturaApiService.getProducts(filters)
    },
    staleTime: 10 * 60 * 1000, // Cache por 10 minutos
    // cacheTime: 30 * 60 * 1000, // Mantener en caché por 30 minutos
    retry: 2,
    retryDelay: 2000,
  })

  // Extraer categorías
  const categories = useMemo(() => {
    if (!query.data?.message?.data) return []
    
    const uniqueCategories = new Set<string>()
    query.data.message.data.forEach(product => {
      if (product.item_group?.trim()) {
        uniqueCategories.add(product.item_group.trim())
      }
    })
    
    return Array.from(uniqueCategories).sort()
  }, [query.data])

  // Extraer marcas
  const brands = useMemo(() => {
    if (!query.data?.message?.data) return []
    
    const uniqueBrands = new Set<string>()
    query.data.message.data.forEach(product => {
      if (product.marca?.trim()) {
        uniqueBrands.add(product.marca.trim())
      }
    })
    
    return Array.from(uniqueBrands).sort()
  }, [query.data])

  return {
    ...query,
    products: query.data?.message?.data || [],
    categories,
    brands,
  }
}