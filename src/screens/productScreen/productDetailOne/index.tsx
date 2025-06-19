// src/screens/productScreen/productDetailOne/index.tsx
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator, Alert } from 'react-native'
import React, { FC, useEffect } from 'react'
import { commonStyles } from '@src/style/commonStyle.css'
import { windowWidth } from '@src/themes/appConstant'
import { external } from '@src/style/external.css'
import { Plus } from '@src/utils/icon'
import { addtoBag, buyNow, writeYourReview } from '@src/constant'
import styles from './style.css'
import { newArrivalBigData } from '@src/data/homeScreenTwo'
import { Cart } from '@src/assets/icons/cart'
import { useValues } from '@App'
import {
  SliderDetails,
  RatingScreen,
  KeyFeatures,
  IconProduct,
  BrandData,
  InfoContainer,
  DescriptionText,
  DetailsTextContainer,
  NewArrivalBigContainer,
} from '@src/components'
import { BottomContainer, HeadingCategory } from '@src/commonComponents'
import { apiService, Product } from '../../../services/api'
import { useQuery } from '@tanstack/react-query'

interface ProductDetailOneProps {
  navigation: {
    navigate: (screen: string) => void
    goBack: () => void
  }
  route: {
    params: {
      productId?: string
      id?: string // Para compatibilidad con navegación existente
    }
  }
}

export function ProductDetailOne({ navigation, route }: ProductDetailOneProps) {
  const { bgFullStyle, textColorStyle, t, textRTLStyle, iconColorStyle } = useValues()
  
  // Manejar tanto productId como id para compatibilidad
  const productId = route.params?.productId || route.params?.id
  
  // Validar que tenemos un productId
  useEffect(() => {
    if (!productId) {
      Alert.alert(
        'Error',
        'Product ID is required',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      )
    }
  }, [productId, navigation])

  const { data: productResponse, isLoading, error } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => apiService.getProduct(productId as string),
    enabled: !!productId, // Solo ejecutar si tenemos productId
  })

  // Mostrar loading
  if (isLoading) {
    return (
      <View style={[commonStyles.commonContainer, { 
        backgroundColor: bgFullStyle, 
        justifyContent: 'center', 
        alignItems: 'center' 
      }]}>
        <ActivityIndicator size="large" color={iconColorStyle} />
        <Text style={[{ color: textColorStyle, marginTop: 10 }]}>
          Loading product...
        </Text>
      </View>
    )
  }

  // Mostrar error
  if (error || !productResponse) {
    return (
      <View style={[commonStyles.commonContainer, { 
        backgroundColor: bgFullStyle, 
        justifyContent: 'center', 
        alignItems: 'center' 
      }]}>
        <Text style={[{ color: textColorStyle, textAlign: 'center', marginBottom: 20 }]}>
          Error loading product
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            backgroundColor: iconColorStyle,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 5
          }}
        >
          <Text style={{ color: 'white' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const product = productResponse.message

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[external.Pb_80]}
        style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
      >
        <View>
          <SliderDetails product={product} />
          <View style={[external.mh_20]}>
            <Text style={[styles.productTitle, { color: textColorStyle }]}>
              {product.item_name}
            </Text>
            <Text style={[styles.productPrice, { color: iconColorStyle }]}>
              ${product.precios?.precio_a || 0}
            </Text>
            
            {/* Stock availability */}
            {product.stocks && product.stocks.length > 0 && (
              <View style={styles.stockContainer}>
                <Text style={[styles.stockText, { color: textColorStyle }]}>
                  Stock: {product.stocks.reduce((total, stock) => total + stock.actual_qty, 0)} units
                </Text>
              </View>
            )}

            {/* Brand */}
            {product.marca && (
              <Text style={[styles.brandText, { color: textColorStyle }]}>
                Brand: {product.marca}
              </Text>
            )}

            {/* Description */}
            {product.description && (
              <View style={styles.descriptionContainer}>
                <Text style={[styles.descriptionTitle, { color: textColorStyle }]}>
                  Description
                </Text>
                <Text style={[styles.descriptionText, { color: textColorStyle }]}>
                  {product.description}
                </Text>
              </View>
            )}

            <DetailsTextContainer />
            <DescriptionText />
            <InfoContainer />
            <BrandData />
            <IconProduct />
            <KeyFeatures />
          </View>
        </View>
        
        <RatingScreen />
        <Text style={[styles.writeYourReview, { color: textColorStyle }]}>
          {writeYourReview}
        </Text>
        
        <View style={[external.mh_20, external.mt_20]}>
          <HeadingCategory
            value={'Similar Products'}
            seeall={t('transData.seeAll')}
          />
          {/* Usar key único para cada item */}
          <NewArrivalBigContainer
            data={newArrivalBigData.map((item, index) => ({
              ...item,
              key: `similar-product-${index}-${item.id || Math.random()}`
            }))}
            style={external.mt_15}
          />
        </View>
      </ScrollView>

      {/* Bottom action buttons */}
      <BottomContainer>
        <View style={[external.fd_row, external.js_space]}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={[
              styles.bottomButton,
              { backgroundColor: bgFullStyle, borderColor: iconColorStyle }
            ]}
          >
            <Cart />
            <Text style={[styles.bottomButtonText, { color: textColorStyle }]}>
              {addtoBag}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.bottomButton, { backgroundColor: iconColorStyle }]}
          >
            <Plus />
            <Text style={[styles.bottomButtonText, { color: 'white' }]}>
              {buyNow}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomContainer>
    </View>
  )
}