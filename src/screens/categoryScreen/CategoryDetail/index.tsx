// src/screens/categoryScreen/CategoryDetail/index.tsx
import { TouchableOpacity, View, Text, Image, FlatList, ActivityIndicator, Alert } from 'react-native'
import React, { useState, useEffect } from 'react'
import { FullHeader } from '@src/commonComponents'
import { external } from '@src/style/external.css'
import { Notification } from '@src/utils/icon'
import { SearchContainer } from '@src/components'
import { windowWidth } from '@src/themes/appConstant'
import { useValues } from '@App'
import { SortContainer } from '@src/components/categoryContainer'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { YellowStar } from '@src/assets/icons/yellowStar'
import { commonStyles } from '@src/style/commonStyle.css'
import styles from './styles'
import { tfacturaApiService, ProductFilters } from '@src/services/api'
import { useQuery } from '@tanstack/react-query'
import { SubcategoryList } from '@src/components/categoryContainer/CategoryTreeContainer'
import { ProductSkeletonGrid } from '@src/components/common/ProductSkeleton'

interface CategoryDetailProps {
  route: {
    params?: {
      categoryName?: string;
      parentCategory?: string;
      categoryFilter?: string;
      searchQuery?: string;
      searchMode?: boolean;
    }
  }
}

export function CategoryDetail({ route }: CategoryDetailProps) {
  const navigation = useNavigation<any>()
  const { categoryName, parentCategory, categoryFilter, 
    searchQuery,
    searchMode  } = route.params || {}
  
  // Si tenemos categoryFilter, filtrar por esa categoría específica
  // Si tenemos parentCategory, es una navegación de categorías padre
  const categoryToFilter = categoryFilter || parentCategory
  const [isSearchMode, setIsSearchMode] = useState(searchMode || false)
  const [searchText, setSearchText] = useState(searchQuery || '')
  
  const [filters, setFilters] = useState<ProductFilters>({
    lpl: 20,
    lps: 0,
    oby: 'modified',
    obyd: 'desc',
    ...(categoryToFilter && { cat: categoryToFilter })
  })
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | null>(null)
  const [accumulatedProducts, setAccumulatedProducts] = useState<any[]>([])

  const {
    bgFullStyle,
    textColorStyle,
    linearColorStyle,
    linearColorStyleTwo,
    isDark,
    textRTLStyle,
    viewRTLStyle,
    t,
  } = useValues()

  const { data: productsResponse, isLoading, error, refetch } = useQuery({
    queryKey: ['products', filters, searchText, isSearchMode],
    queryFn: () => {
      if (isSearchMode && searchText.trim().length >= 2) {
        // Usar búsqueda con texto
        return tfacturaApiService.searchProducts({ 
          searchTerm: searchText,
          ...filters 
        });
      } else {
        // Usar listado normal
        return tfacturaApiService.getProducts(filters);
      }
    },
    retry: 3,
    retryDelay: 1000,
  })

  // Acumular productos cuando lleguen nuevos datos
  useEffect(() => {
    if (productsResponse?.message?.data) {
      const newProducts = productsResponse.message.data
      if (filters.lps === 0) {
        // Primera página: reemplazar productos
        setAccumulatedProducts(newProducts)
      } else {
        // Páginas siguientes: acumular productos
        setAccumulatedProducts(prev => [...prev, ...newProducts])
      }
    }
  }, [productsResponse])

  // Resetear productos acumulados cuando cambien filtros o búsqueda
  useEffect(() => {
    setAccumulatedProducts([])
    setFilters(prev => ({ ...prev, lps: 0 }))
  }, [searchText, isSearchMode, categoryToFilter])

  // Handle errors
  useEffect(() => {
    if (error) {
      console.error('Error loading products:', error)
      Alert.alert(
        'Error',
        'Failed to load products. Please try again.',
        [
          { text: 'Retry', onPress: () => refetch() },
          { text: 'Go Back', onPress: () => navigation.goBack() }
        ]
      )
    }
  }, [error])

  // Función para manejar búsqueda desde SearchContainer
const handleSearch = (query: string) => {
  console.log('🔍 Search triggered:', query);
  setSearchText(query);
  setIsSearchMode(true);
  
  // Limpiar filtros de categoría al buscar
  setFilters(prev => ({ 
    ...prev, 
    cat: undefined,
    lps: 0 
  }));
};

// Función para limpiar búsqueda
const clearSearch = () => {
  console.log('🧹 Clearing search');
  setSearchText('');
  setIsSearchMode(false);
  
  // Restaurar filtros de categoría
  setFilters(prev => ({ 
    ...prev, 
    ...(categoryToFilter && { cat: categoryToFilter }),
    lps: 0 
  }));
};

  const back = () => {
    try {
      if (navigation.canGoBack()) {
        navigation.goBack()
      } else {
        navigation.navigate('Home')
      }
    } catch (error) {
      console.error('Navigation error:', error)
    }
  }

  const color: string = isDark ? '#000' : '#F3F5FB'

  const renderEmpty = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }}>
      {isLoading ? (
        <>
          <ActivityIndicator size="large" color={textColorStyle} />
          <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 10 }]}>
            Cargando productos...
          </Text>
        </>
      ) : (
        <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
          No se encontraron productos en esta categoría
        </Text>
      )}
    </View>
  )

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    // Obtener imagen (revertir orden del API)
    let imageSource
    if (item.imagenes && item.imagenes.length > 0) {
      const reversedImages = [...item.imagenes].reverse()
      imageSource = { uri: reversedImages[0] }
    } else if (item.image) {
      imageSource = { uri: item.image }
    } else {
      // Usar placeholder
      imageSource = require('@src/assets/images/placeholder.png')
    }

    // Calcular porcentaje de descuento
    const precioNormal = item.precios?.precio_normal || 0
    const precioVenta = item.precios?.precio_venta || 0
    const descuento = precioNormal > precioVenta ? Math.round(((precioNormal - precioVenta) / precioNormal) * 100) : 0

    return (
      <View style={{
        marginBottom: 7,
        width: '46%',
      }}>
        <TouchableOpacity
          onPress={() => {
            try {
              navigation.navigate('ProductDetailOne', {
                productId: item.name,
                id: item.name
              })
            } catch (error) {
              console.error('Navigation error:', error)
              Alert.alert('Error', 'Failed to open product details')
            }
          }}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={['#fff', '#fff']}
            style={[
              styles.viewContainer,
            ]}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={['#fff', '#fff']}
              style={styles.menuItemContent}
            >
              <View style={[styles.imgContainer, { backgroundColor: '#fff' }]}>
                <Image
                  style={styles.img}
                  source={imageSource}
                  resizeMode="contain"
                  onError={(error) => {
                    console.warn('Image load error:', error.nativeEvent.error)
                  }}
                />
                {descuento > 0 && (
                  <View style={{
                    position: 'absolute',
                    top: 5,
                    left: 5,
                    backgroundColor: '#FF5252',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 4
                  }}>
                    <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                      -{descuento}%
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={[external.ph_10, external.pv_10]}>
                <Text 
                  style={[styles.title, { color: textColorStyle }]}
                  numberOfLines={2}
                >
                  {item.item_name || 'Product'}
                </Text>
                
                <Text 
                  style={[styles.subtitle, { color: textColorStyle },  {marginVertical: 4}]}
                  numberOfLines={1}
                >
                  {item.marca || 'N/A'}
                </Text>
                
                <View
                  style={[{ flexDirection: viewRTLStyle }]}
                  >
                  <View
                    style={[
                      external.fd_row,
                      external.ai_center,
                      { width: '95%' },
                      { flexDirection: viewRTLStyle },
                    ]}
                  >
                    <Text style={[ { marginRight: 5, color: '#1196d4', fontWeight: 'bold' }]}>
                      ${item.precios?.precio_venta?.toFixed(2) || '0.00'}
                    </Text>
                    <Text style={[ { color: textColorStyle, textDecorationLine: 'line-through' }]}>
                      ${item.precios?.precio_normal?.toFixed(2) || '0.00'}
                    </Text>
                  </View>
                </View>
                
                {/* Stock indicator
                {item.stocks && item.stocks.length > 0 && (
                  <Text style={[{ 
                    fontSize: 10,
                    color: item.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0) > 0 
                      ? '#4CAF50' : '#F44336' 
                  }]}>
                    {item.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0) > 0 
                      ? 'En Stock' : 'Agotado'}
                  </Text>
                )} */}
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    )
  }

const products = accumulatedProducts
  .filter(item => {
    const stockAvailable = item.stocks?.reduce((total: number, stock: any) => total + stock.actual_qty, 0) || 0
    return stockAvailable > 0
  })
  .sort((a, b) => {
    if (!priceSort) return 0
    const priceA = a.precios?.precio_venta || 0
    const priceB = b.precios?.precio_venta || 0
    return priceSort === 'asc' ? priceA - priceB : priceB - priceA
  })

  // Título dinámico basado en el contexto
  const getPageTitle = () => {
    if (isSearchMode && searchText) {
      return `Buscar: ${searchText}`;
    }
    if (categoryName) return categoryName
    if (categoryFilter) return categoryFilter
    if (parentCategory) return parentCategory
    return 'Productos'
  }

  // Header component separado
  const HeaderComponent = () => (
    <View>
      <FullHeader
        onpressBack={back}
        text={getPageTitle()}
      />

      <View style={[external.mb_5]}>
      <SearchContainer
        onSearch={handleSearch}
        searchQuery={searchText}
        editable={true}
        categoryFilter={categoryToFilter}
      />

      {/* Filtro de ordenamiento por precio - solo en búsqueda */}
      {(isSearchMode || categoryToFilter) && products.length > 0 && (
        <View style={[external.mh_20, external.mt_10]}>
          <TouchableOpacity
            onPress={() => {
              if (priceSort === null) setPriceSort('asc')
              else if (priceSort === 'asc') setPriceSort('desc')
              else setPriceSort(null)
            }}
            style={{
              padding: 10,
              backgroundColor: '#fff',
              borderRadius: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: '#e0e0e0'
            }}
          >
            <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
              Precio: {priceSort === 'asc' ? '↑ Menor a Mayor' : priceSort === 'desc' ? '↓ Mayor a Menor' : '—'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
        
        {/* Mostrar subcategorías si estamos viendo una categoría padre */}
        {parentCategory && !categoryFilter && (
          <SubcategoryList
            parentCategory={parentCategory}
            onSubcategorySelect={(subcategory) => {
              setFilters(prev => ({ ...prev, cat: subcategory.name }))
            }}
          />
        )}
        
        {/* <SortContainer /> */}
        
        {/* Información de filtros activos */}
        {(filters.cat || filters.marca || searchQuery) && (
          <View style={[
            external.mt_10,
            external.p_10,
            {
              backgroundColor: '#E3F2FD',
              borderRadius: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between'
            }
          ]}>
            <Text style={[commonStyles.subtitleText, { color: '#1976D2' }]}>
              📁 Filtrando por: {filters.cat || filters.marca || `"${searchQuery}"`}
            </Text>
            <TouchableOpacity
              onPress={() => {
                console.log('🧹 Clearing all filters')
                setFilters(prev => ({ ...prev, cat: undefined })) // ✅ Limpiar búsqueda
                refetch() // Refrescar productos
              }}
              style={{
                backgroundColor: '#1976D2',
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 4
              }}
            >
              <Text style={{ color: 'white', fontSize: 12 }}>Limpiar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  )

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <HeaderComponent />
      
      {isLoading && products.length === 0 ? (
        renderEmpty()
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(item, index) => `product-${item.name}-${index}`}
          numColumns={2}
          contentContainerStyle={[external.pb_80]}
          ListEmptyComponent={!isLoading ? renderEmpty : null}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ 
            justifyContent: 'space-between',
            paddingHorizontal: windowWidth(12)
          }}
          onRefresh={refetch}
          refreshing={isLoading}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (products.length >= filters.lpl!) {
              setFilters(prev => ({ ...prev, lps: (prev.lps || 0) + (prev.lpl || 20) }))
            }
          }}
          // Optimizaciones para performance
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          getItemLayout={(data, index) => ({
            length: 200, // Altura estimada del item
            offset: 200 * index,
            index,
          })}
        />
      )}
    </View>
  )
}