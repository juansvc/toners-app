import { useQuery } from '@tanstack/react-query'
import { tfacturaApiService } from '@src/services/api'
import { ScrollView, TouchableOpacity, View, ActivityIndicator } from 'react-native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { commonStyles } from '@src/style/commonStyle.css'
import styles from './style'
import { useState, useMemo } from 'react'
import { useValues } from '@App'
import { Text } from 'react-native'
import { external } from '@src/style/external.css'
import { useNavigation } from '@react-navigation/native'
import { NewArrivalContainer } from '@src/components/homeScreen/homeIndex'
import { tfacturaCategoriesService } from '@src/services/categories'

export function ProductSwiper() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const { textColorStyle, t } = useValues()

  // Obtener productos (igual que en SearchContainer para extraer categorías)
  const { data: productsResponse, isLoading: productsLoading } = useQuery({
    queryKey: ['all-products-swiper'],
    queryFn: () => {
      const filters = { 
        lpl: 1000, // Muchos productos para obtener todas las categorías
        lps: 0,
        oby: "modified" as const,
        obyd: "desc" as const
      };
      return tfacturaApiService.getProducts(filters)
    },
    staleTime: 5 * 60 * 1000,
  })

  // Extraer categorías únicas de los productos (igual que las marcas)
  const categoriesWithProducts = useMemo(() => {
    if (!productsResponse?.message?.data) return []
    
    const allProducts = productsResponse.message.data
    console.log('📁 Extracting categories from products:', allProducts.length)
    
    // Crear Set para categorías únicas
    const uniqueCategories = new Set<string>()
    
    allProducts.forEach(product => {
      if (product.item_group && product.item_group.trim()) {
        uniqueCategories.add(product.item_group.trim())
      }
    })
    
    // Convertir a array y ordenar
    const categoriesArray = Array.from(uniqueCategories).sort()
    console.log('📁 Found unique categories:', categoriesArray)
    
    return categoriesArray
  }, [productsResponse])

  // Obtener productos de la categoría seleccionada
  const { data: categoryProductsResponse } = useQuery({
    queryKey: ['category-products', selectedCategory],
    queryFn: () => {
      const filters = { 
        lpl: 100,
        lps: 0,
        oby: "modified" as const,
        obyd: "desc" as const
      };
      
      if (selectedCategory === 'all') {
        return tfacturaApiService.getProducts(filters)
      } else {
        return tfacturaApiService.getProductsByCategory(selectedCategory, filters)
      }
    },
    enabled: !!selectedCategory
  })

  // Preparar categorías para mostrar
  const categoryItems = useMemo(() => {
    // FIXME: Categorias quemadas
    const fixedCategories = [
      'Laptops',
      'Celulares', 
      'Smartwatch',
      'Tablets',
      'Headphones',
      'Impresoras',
      'All in One',
      'Desktop & Servidores',
      'Televisores',
      'Monitores',
      'Proyectores',
      'Cámaras de seguridad',
      'Tabletas Gráficas',
      'Auriculares & Manos Libres',
      'Teclados',
      'Mouse',
      'Parlantes / Bocinas',
      'Discos Duros Externos',
      'Pen Drive',
      'Routers',
      'Extensores',
      'Mochilas & Estuches',
      'Sistemas de Enfriamiento',
      'Energía & Protección'
    ]

    const items = [{ id: 'all', name: 'Todo' }]
    
    // Agregar categorías fijas en el orden especificado
    fixedCategories.forEach(categoryName => {
      items.push({ id: categoryName, name: categoryName })
    })
    
    console.log('📁 Using fixed category order:', items)
    return items
  }, [categoriesWithProducts])

  // Productos de la categoría seleccionada
  const products = useMemo(() => {
    if (!categoryProductsResponse?.message?.data) return []
    
    return categoryProductsResponse.message.data
      .filter(product => {
        const stockAvailable = product.stocks?.reduce((total, stock) => total + stock.actual_qty, 0) || 0
        return stockAvailable > 0
      })
      .slice(0, 4)
  }, [categoryProductsResponse])

  const renderCategoryItem = (item: any) => (
    <TouchableOpacity
      style={[
        styles.container,
        item.id === selectedCategory ? styles.selectedMenuItem : null,
      ]}
      onPress={() => {
        console.log('📁 Category selected:', item.name)
        setSelectedCategory(item.id)
      }}
    >
      <Text
        style={[
          commonStyles.subtitleText,
          item.id === selectedCategory ? styles.selectedMenuItemText : null,
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  )
  const navigation = useNavigation<any>();

  console.log('📁 ProductSwiper render - categories:', categoryItems.length, 'products:', products.length, 'loading:', productsLoading)

  return (
    <View style={[external.mh_20, external.mt_10]}>
      <SolidLine />
      
      {/* Loading state */}
      {productsLoading ? (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#1196d4" />
          <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 8 }]}>
            Cargando categorías...
          </Text>
        </View>
      ) : (
        /* Scroll de categorías */
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 5, paddingVertical: 10 }}
        >
          {categoryItems.map(item => (
            <View key={item.id} style={{ marginHorizontal: 4 }}>
              {renderCategoryItem(item)}
            </View>
          ))}
        </ScrollView>
      )}
      
      <SolidLine />
      
      {/* Mostrar productos de la categoría seleccionada */}
      {products.length > 0 && (
        <View style={[{ marginHorizontal: -20 }]}>
          {/* Header con título y botón Ver Todos */}
          <View style={[external.fd_row, external.js_space, external.ai_center, { paddingHorizontal: 20, marginBottom: 10 }]}>
            <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
              {`Productos ${selectedCategory === 'all' ? '' : `- ${selectedCategory}`}`}
            </Text>
            <TouchableOpacity 
              onPress={() => {
                navigation.navigate('CategoryDetail', {
                  categoryFilter: selectedCategory === 'all' ? undefined : selectedCategory,
                  categoryName: selectedCategory === 'all' ? 'Todos los productos' : selectedCategory
                })
              }}
            >
              <Text style={[commonStyles.subtitleText, { color: '#1196d4', fontSize: 14 }]}>
                Ver todos →
              </Text>
            </TouchableOpacity>
          </View>
          <NewArrivalContainer
            data={products.map(product => ({
              img: product.imagenes?.[0] 
                ? { uri: product.imagenes[0] }
                : require('@src/assets/images/placeholder.png'),
              title: product.item_name || 'Producto',
              subtitle: product.marca || '',
              rating: 4.5,
              price: product.precios?.precio_a || 0,
              underlinePrice: (product.precios?.precio_a || 0) * 1.2,
              name: product.name,
              id: product.name,
              showCartButton: true,
              product: product,
            }))}
            value=""
            show={false}
          />
        </View>
      )}
      
      {/* Mensaje si no hay productos */}
      {!productsLoading && products.length === 0 && selectedCategory !== 'all' && (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle + '80' }]}>
            No hay productos disponibles en "{selectedCategory}"
          </Text>
        </View>
      )}
      
      {/* Debug info */}
      {/* {__DEV__ && (
        <View style={{ padding: 10, backgroundColor: '#f0f0f0', margin: 10 }}>
          <Text style={{ fontSize: 10 }}>
            Debug: {categoryItems.length} categorías, {products.length} productos, loading: {productsLoading ? 'sí' : 'no'}
          </Text>
        </View>
      )} */}
    </View>
  )
}