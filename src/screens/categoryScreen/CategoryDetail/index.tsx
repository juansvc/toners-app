import { ScrollView, TouchableOpacity, View, Text, Image, FlatList } from 'react-native'
import React, { useState } from 'react'
import { FullHeader, PlusIcon } from '@src/commonComponents'
import { external } from '@src/style/external.css'
import { Notification } from '@src/utils/icon'
import { categoryDetailData } from '@src/data/homeScreenTwo'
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
    currSymbol,
    currPrice,
  } = useValues()

  const { data: productsResponse, isLoading, error } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => apiService.getProducts(filters),
  })

  const back = () => {
    navigation.pop(1)
  }

  const color: string = isDark ? '#000' : '#F3F5FB'

  const renderEmpty = () => (
    <Text
      style={[
        commonStyles.subtitleText,
        { textAlign: 'center', marginTop: 20, color: textColorStyle },
      ]}
    >
      {isLoading ? 'Loading...' : 'No Data Found'}
    </Text>
  )

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <View style={{ paddingHorizontal: windowWidth(12) }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('ProductDetailOne', { 
          productId: item.name, // Usar el SKU como productId
          id: item.name // Para compatibilidad
        })}
      >
        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={linearColorStyleTwo}
          style={[
            styles.viewContainer,
            { backgroundColor: bgFullStyle },
            { width: windowWidth(205) },
          ]}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={linearColorStyle}
            style={styles.menuItemContent}
          >
            <View style={[styles.imgContainer, { backgroundColor: color }]}>
              {/* <Image 
                style={styles.img} 
                source={
                  item.image 
                    ? { uri: item.image }
                    : require('@src/assets/images/placeholder.png')
                }
                resizeMode="contain"
              /> */}
            </View>
            <View style={[external.ph_10, external.pv_10]}>
              <Text 
                style={[styles.title, { color: textColorStyle }]}
                numberOfLines={2}
              >
                {item.item_name}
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
                  4.5 {/* Placeholder rating */}
                </Text>
              </View>
              <Text style={[styles.price, { color: textColorStyle }]}>
                ${item.precios?.precio_a || 0}
              </Text>
            </View>
          </LinearGradient>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  )

  const products = productsResponse?.message?.data || []

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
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

      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={(item, index) => `product-${item.name}-${index}`}
        numColumns={2}
        contentContainerStyle={[external.pt_20, external.pb_80]}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
      />
    </View>
  )
}