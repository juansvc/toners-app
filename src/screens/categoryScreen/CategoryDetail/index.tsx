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
import { apiService, ProductFilters } from '@src/services/api'
import { useQuery } from '@tanstack/react-query'

export function CategoryDetail() {
  const navigation = useNavigation<any>()
  const [filters, setFilters] = useState<ProductFilters>({
    lpl: 20,
    lps: 0,
    oby: 'modified',
    obyd: 'desc'
  })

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
    queryKey: ['products', filters],
    queryFn: () => apiService.getProducts(filters),
    retry: 3,
    retryDelay: 1000,
  })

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
            Loading products...
          </Text>
        </>
      ) : (
        <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
          No products found
        </Text>
      )}
    </View>
  )

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    // Obtener imagen
    let imageSource
    if (item.imagenes && item.imagenes.length > 0) {
      imageSource = { uri: item.imagenes[0] }
    } else if (item.image) {
      imageSource = { uri: item.image }
    } else {
      // Usar placeholder o imagen por defecto
      imageSource = require('@src/assets/images/placeholder.png')
    }

    return (
      <View style={{ 
        paddingHorizontal: windowWidth(6), 
        marginBottom: 15,
        width: '48%'
      }}>
        <TouchableOpacity
          activeOpacity={0.9}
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
            colors={linearColorStyleTwo}
            style={[
              styles.viewContainer,
              { backgroundColor: bgFullStyle },
            ]}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={styles.menuItemContent}
            >
              <View style={[styles.imgContainer, { backgroundColor: color }]}>
                <Image 
                  style={styles.img} 
                  source={imageSource}
                  resizeMode="contain"
                  onError={(error) => {
                    console.warn('Image load error:', error.nativeEvent.error)
                  }}
                />
              </View>
              
              <View style={[external.ph_10, external.pv_10]}>
                <Text 
                  style={[styles.title, { color: textColorStyle }]}
                  numberOfLines={2}
                >
                  {item.item_name || 'Product'}
                </Text>
                
                <Text 
                  style={[styles.subtitle, { color: textColorStyle }]}
                  numberOfLines={1}
                >
                  {item.marca || 'N/A'}
                </Text>
                
                <View style={[external.fd_row, external.ai_center, external.mt_5]}>
                  <YellowStar />
                  <Text style={[styles.rating, { color: textColorStyle }]}>
                    4.5
                  </Text>
                </View>
                
                <Text style={[styles.price, { color: textColorStyle }]}>
                  ${item.precios?.precio_a?.toFixed(2) || '0.00'}
                </Text>
                
                {/* Stock indicator */}
                {item.stocks && item.stocks.length > 0 && (
                  <Text style={[styles.stock, { 
                    color: item.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0) > 0 
                      ? '#4CAF50' : '#F44336' 
                  }]}>
                    {item.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0) > 0 
                      ? 'In Stock' : 'Out of Stock'}
                  </Text>
                )}
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    )
  }

  const products = productsResponse?.message?.data || []

  // Header component separado para evitar ScrollView anidado
  const HeaderComponent = () => (
    <View>
      <FullHeader
        onpress={back}
        text="Products"
        rightIcon={<Notification />}
        containerStyle={[external.mh_20, external.mb_15]}
      />
      
      <View style={[external.mh_20]}>
        <SearchContainer />
        <SortContainer />
      </View>
    </View>
  )

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      {/* Header separado del FlatList */}
      <HeaderComponent />
      
      {/* FlatList principal - SIN ScrollView wrapper */}
      {isLoading && products.length === 0 ? (
        renderEmpty()
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(item, index) => `product-${item.name}-${index}`}
          numColumns={2}
          contentContainerStyle={[external.pt_20, external.pb_80]}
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