import { useQuery } from '@tanstack/react-query'
import { tfacturaApiService } from '@src/services/api'
import { FlatList, ScrollView, TouchableOpacity, View } from 'react-native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { commonStyles } from '@src/style/commonStyle.css'
import styles from './style'
import { useState } from 'react'
import { useValues } from '@App'
import { Text } from 'react-native'
import { external } from '@src/style/external.css'
import { useNavigation } from '@react-navigation/native'
import { NewArrivalContainer } from '@src/components/homeScreen/homeIndex'
import { tfacturaCategoriesService } from '@src/services/categories'


export function ProductSwiper() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const { textColorStyle, t } = useValues()

  const { data: categoryResponse, isLoading, error } = useQuery({
      queryKey: ['categories'],
      queryFn: () => tfacturaCategoriesService.getCategoryTree(),
      retry: 3,
      retryDelay: 1000,
    });
  
    const categories = categoryResponse?.message || [];

  // Obtener productos de la categoría seleccionada
  const { data: productsResponse } = useQuery({
    queryKey: ['category-products', selectedCategory],
    queryFn: () => {
      // AGREGAR LOS MISMOS FILTROS QUE USA LA BÚSQUEDA
      const filters = { 
        lpl: 100,  // Usar máximo permitido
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

  // Preparar datos de categorías para mostrar
  const categoryItems = [
    { id: 'all', name: 'Todo' },
    ...(categories?.slice(0, 20).map((cat, index) => ({ 
      id: cat.name, 
      name: cat.name 
    })) || [])
  ]


  const products = (productsResponse?.message?.data || [])
  .filter(product => {
    const stockAvailable = product.stocks?.reduce((total, stock) => total + stock.actual_qty, 0) || 0
    return stockAvailable > 0
  })
  .slice(0, 4)

  const renderCategoryItem = (item: any) => (
    <TouchableOpacity
      style={[
        styles.container,
        item.id === selectedCategory ? styles.selectedMenuItem : null,
      ]}
      onPress={() => setSelectedCategory(item.id)}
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

  return (
    <View style={[external.mh_20, external.mt_10]}>
      <SolidLine />
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 5 }}
      >
        {categoryItems.map(item => (
          <View key={item.id}>{renderCategoryItem(item)}</View>
        ))}
      </ScrollView>
      <SolidLine />
      
      {/* Mostrar productos de la categoría seleccionada */}
      {products.length > 0 && (
        <View style={[ { marginHorizontal: -20 }]}>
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
            value={`Productos ${selectedCategory === 'all' ? '' : `- ${selectedCategory}`}`}
            show={true}
          />
        </View>
      )}
    </View>
  )
}