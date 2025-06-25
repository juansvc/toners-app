import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator, Alert } from 'react-native'
import React, { useEffect } from 'react'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { Plus } from '@src/utils/icon'
import { addtoBag, buyNow, writeYourReview } from '@src/constant'
import styles from './style.css'
import { newArrivalBigData } from '@src/data/homeScreenTwo'
import { Cart } from '@src/assets/icons/cart'
import { useValues } from '@App'
import { BottomContainer, HeadingCategory } from '@src/commonComponents'
import { apiService } from '../../../services/api'
import { useQuery } from '@tanstack/react-query'

// Importar solo los componentes que existen y funcionan
import { SliderDetails } from '@src/components/productDetail/productOne/sliderDetails'
import { BrandData } from '@src/components/productDetail/productOne/brandData'
import { KeyFeatures } from '@src/components/productDetail/productOne/keyFeatures'
import { RatingScreen } from '@src/components/productDetail/productOne/reviewScreen'

// Crear componentes fallback simples para los que faltan
const InfoContainer = () => {
  const { textColorStyle } = useValues()
  return (
    <View style={[external.mt_15]}>
      <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
        Product Information
      </Text>
    </View>
  )
}

const DescriptionText = () => {
  const { textColorStyle } = useValues()
  return (
    <View style={[external.mt_10]}>
      <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
        Product description will be displayed here
      </Text>
    </View>
  )
}

const DetailsTextContainer = () => {
  const { textColorStyle } = useValues()
  return (
    <View style={[external.mt_10]}>
      <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
        Product Details
      </Text>
    </View>
  )
}

const IconProduct = () => <View style={[external.mt_10]} />

const NewArrivalBigContainer = ({ data, style }: { data: any[], style?: any }) => {
  const { textColorStyle } = useValues()
  return (
    <View style={style}>
      <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
        Similar products coming soon...
      </Text>
    </View>
  )
}

interface ProductDetailOneProps {
  navigation: {
    navigate: (screen: string) => void
    goBack: () => void
  }
  route: {
    params: {
      productId?: string
      id?: string
    }
  }
}

export function ProductDetailOne({ navigation, route }: ProductDetailOneProps) {
  const { bgFullStyle, textColorStyle, t, textRTLStyle, iconColorStyle } = useValues()
  
  const productId = route.params?.productId || route.params?.id
  
  console.log('ProductDetailOne - productId:', productId)

  useEffect(() => {
    if (!productId) {
      console.error('ProductDetailOne - No productId provided')
      Alert.alert(
        'Error',
        'Product ID is required',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      )
    }
  }, [productId, navigation])

  const { data: productResponse, isLoading, error } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => {
      console.log('Fetching product with ID:', productId)
      return apiService.getProduct(productId as string)
    },
    enabled: !!productId,
    retry: 3,
    retryDelay: 1000,
  })

  useEffect(() => {
    if (error) {
      console.error('ProductDetailOne - Error loading product:', error)
    }
  }, [error])

  if (isLoading) {
    return (
      <View style={[commonStyles.commonContainer, { 
        backgroundColor: bgFullStyle, 
        justifyContent: 'center', 
        alignItems: 'center' 
      }]}>
        <ActivityIndicator size="large" color={iconColorStyle} />
        <Text style={[{ color: textColorStyle, marginTop: 10 }]}>
          Loading product details...
        </Text>
      </View>
    )
  }

  if (error || !productResponse) {
    return (
      <View style={[commonStyles.commonContainer, { 
        backgroundColor: bgFullStyle, 
        justifyContent: 'center', 
        alignItems: 'center',
        padding: 20
      }]}>
        <Text style={[{ color: textColorStyle, textAlign: 'center', marginBottom: 20 }]}>
          Error loading product details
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
  console.log('ProductDetailOne - Product loaded:', product.item_name)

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
            <Text style={[commonStyles.titleText19, { 
              color: textColorStyle, 
              fontSize: 20, 
              fontWeight: 'bold',
              marginTop: 15 
            }]}>
              {product.item_name}
            </Text>
            
            <Text style={[{ 
              color: iconColorStyle, 
              fontSize: 18, 
              marginTop: 5,
              fontWeight: 'bold'
            }]}>
              ${product.precios?.precio_a?.toFixed(2) || '0.00'}
            </Text>
            
            {product.stocks && product.stocks.length > 0 && (
              <View style={[external.mt_10]}>
                <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                  Stock: {product.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0)} units
                </Text>
              </View>
            )}

            {product.marca && (
              <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 5 }]}>
                Brand: {product.marca}
              </Text>
            )}

            {product.item_group && (
              <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 5 }]}>
                Category: {product.item_group}
              </Text>
            )}

            {product.description && (
              <View style={[external.mt_15]}>
                <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                  Description
                </Text>
                <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 5 }]}>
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
        
        <Text style={[{ 
          color: textColorStyle, 
          textAlign: 'center', 
          marginTop: 15,
          fontSize: 16
        }]}>
          {writeYourReview}
        </Text>
        
        <View style={[external.mh_20, external.mt_20]}>
          <HeadingCategory
            value={'Similar Products'}
            seeall={t('transData.seeAll')}
          />
          <NewArrivalBigContainer
            data={newArrivalBigData}
            style={[external.mt_15]}
          />
        </View>
      </ScrollView>

      <BottomContainer>
        <View style={[external.fd_row, external.js_space, external.mh_20]}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={[
              {
                flex: 1,
                backgroundColor: bgFullStyle,
                borderColor: iconColorStyle,
                borderWidth: 1,
                borderRadius: 8,
                paddingVertical: 12,
                marginRight: 10,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center'
              }
            ]}
          >
            <Cart />
            <Text style={[{ color: textColorStyle, marginLeft: 8 }]}>
              {addtoBag}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            activeOpacity={0.9}
            style={[{
              flex: 1,
              backgroundColor: iconColorStyle,
              borderRadius: 8,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center'
            }]}
          >
            <Plus />
            <Text style={[{ color: 'white', marginLeft: 8 }]}>
              {buyNow}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomContainer>
    </View>
  )
}