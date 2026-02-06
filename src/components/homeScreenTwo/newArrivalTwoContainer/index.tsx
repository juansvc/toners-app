import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import { external } from '@src/style/external.css'
import { windowWidth } from '@src/themes/appConstant'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native'
import styles from './style.css'

interface NewArrivalBigContainerProps {
  data: Array<{
    id?: number | string
    img?: any
    title?: string
    subtitle?: string
    price?: number
    rating?: number
    name?: string // Para productos de API
    item_name?: string
    marca?: string
    precios?: {
      precio_a: number
    }
    key?: string
  }>
  horizontal?: boolean
  width?: number
  style?: any
  onItemPress?: (item: any) => void
}

export function NewArrivalBigContainer({
  data,
  horizontal = true,
  width = windowWidth(220),
  style,
  onItemPress,
}: NewArrivalBigContainerProps) {
  const navigation = useNavigation<any>()
  const {
    bgFullStyle,
    textColorStyle,
    linearColorStyle,
    linearColorStyleTwo,
    isDark,
    viewRTLStyle,
  } = useValues()

  const color: string = isDark ? '#000' : '#F3F5FB'

  console.log('📦 NewArrivalBigContainer received:', {
    dataLength: data?.length,
    firstItem: data?.[0],
    hasData: !!data && data.length > 0,
    allData: data,
  })

  const handleItemPress = (item: any) => {
    console.log('🔍 Item pressed from home:', {
      item: item,
      productId: item.name || item.id || item.key,
      hasName: !!item.name,
      hasId: !!item.id,
      hasKey: !!item.key,
      itemKeys: Object.keys(item),
    })
    if (onItemPress) {
      onItemPress(item)
    } else {
      // Navegar a ProductDetailOne con el ID correcto
      const productId = item.name || item.id || item.key
      console.log('🚀 Navigating with productId:', productId)
      navigation.navigate('ProductDetailOne', {
        productId: productId.toString(),
        id: productId.toString(), // Para compatibilidad
      })
    }
  }

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    // Normalizar datos para compatibilidad con diferentes estructuras
    const title = item.item_name || item.title || 'Product'
    const subtitle = item.marca || item.subtitle || ''
    const price = item.precios?.precio_venta || item.price || 0
    const originalPrice = item.precios?.precio_normal || price * 1.2
    const hasDiscount = originalPrice > price
    const image =
      item.imagenes?.length > 0
        ? { uri: item.imagenes[item.imagenes.length - 1] }
        : item.image
          ? typeof item.image === 'string'
            ? { uri: item.image }
            : item.image
          : item.img || require('@src/assets/images/placeholder.png')

    return (
      <View
        style={[
          { paddingHorizontal: windowWidth(10) },
          horizontal && { width: width + windowWidth(10) },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleItemPress(item)}
        >
          <View
            style={[
              styles.viewContainer,
              horizontal && { width: width - windowWidth(12) },
            ]}
          >
            <View style={styles.menuItemContent}>
              {/* Imagen del producto */}
              <View style={[styles.imgContainer, { backgroundColor: '#fff' }]}>
                <Image style={styles.img} source={image} resizeMode="cover" />
                {hasDiscount && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 5,
                      left: 5,
                      backgroundColor: '#FF5252',
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 4,
                      zIndex: 1,
                    }}
                  >
                    <Text
                      style={{
                        color: 'white',
                        fontSize: 10,
                        fontWeight: 'bold',
                      }}
                    >
                      -
                      {Math.round(
                        ((originalPrice - price) / originalPrice) * 100,
                      )}
                      %
                    </Text>
                  </View>
                )}
              </View>

              {/* Información del producto */}
              <View style={[external.ph_10, external.pv_10]}>
                <Text
                  style={[styles.title, { color: textColorStyle }]}
                  numberOfLines={3}
                >
                  {title}
                </Text>

                {/* Precios */}
                <View style={[{ flexDirection: viewRTLStyle, marginTop: 5 }]}>
                  <View
                    style={[
                      external.fd_row,
                      external.ai_center,
                      { width: '95%' },
                      { flexDirection: viewRTLStyle },
                    ]}
                  >
                    <Text style={[{ color: '#1196d4', fontWeight: 'bold' }]}>
                      ${price.toFixed(2)}
                    </Text>

                    {hasDiscount && (
                      <Text
                        style={[
                          {
                            color: textColorStyle + '60',
                            textDecorationLine: 'line-through',
                            fontSize: 12,
                            marginLeft: 4,
                          },
                        ]}
                      >
                        ${originalPrice.toFixed(2)}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    )
  }

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: textColorStyle }]}>
        No products available
      </Text>
    </View>
  )

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={(item, index) => {
        // Generar key único y estable
        return (
          item.key || item.id?.toString() || item.name || `new-arrival-${index}`
        )
      }}
      horizontal={horizontal}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        external.pt_10,
        !horizontal && external.pb_20,
        style,
      ]}
      ListEmptyComponent={renderEmptyComponent}
      // Evitar VirtualizedList warnings
      nestedScrollEnabled={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={5}
      windowSize={5}
      // Para horizontal scrolling
      {...(horizontal && {
        pagingEnabled: false,
        decelerationRate: 'fast',
        snapToInterval: width,
        snapToAlignment: 'start',
      })}
    />
  )
}
