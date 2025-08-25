// PRODUCT PAGE TOP
import React, { useState, useEffect } from 'react'
import { Image, TouchableOpacity, Text, View, ScrollView } from 'react-native'
import { commonStyles } from '@src/style/commonStyle.css'
import { BackLeft, Heart } from '@src/utils/icon'
import { details } from '@src/constant'
import { external } from '@src/style/external.css'
import images from '@src/utils/images'
import { sliderData } from '../../../../data/productDetailBrand'
import { sliderStyles } from './styles.css'
import { useValues } from '@App'
import { Search } from '@src/assets/icons/search'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { useNavigation } from '@react-navigation/native'
import { IconBackground } from '@src/commonComponents'
import { FavoriteButton } from '@src/components/cartComponents'

interface SliderDetailsProps {
  product?: any
  onBackPress?: () => void
}

export function SliderDetails({ product, onBackPress }: SliderDetailsProps) {  const [selected, setSelected] = useState(0)
  // CAMBIO 1: Inicializar con la primera imagen del producto o placeholder
  const [productImage, setProductImage] = useState(images.placeholder)
  const { isDark, textColorStyle, iconColorStyle } = useValues()


  // CAMBIO 2: Lógica mejorada para manejar imágenes del producto
  const productImages = React.useMemo(() => {
    if (product?.imagenes?.length > 0) {
      return product.imagenes.map((img: string, index: number) => ({ 
        id: index, 
        images: { uri: img } 
      }))
    }
    
    if (product?.image) {
      return [{ 
        id: 0, 
        images: { uri: product.image } 
      }]
    }
    
    // Solo usar placeholder si no hay imágenes del producto
    return [{ 
      id: 0, 
      images: images.placeholder 
    }]
  }, [product])

  // CAMBIO 3: Establecer imagen principal cuando cambie el producto
  useEffect(() => {
    if (productImages.length > 0) {
      setProductImage(productImages[0].images)
      setSelected(0)
    }
  }, [productImages])



  const renderItem = (item: any, index: number) => {
    const isSelected = index === selected
    
    return (
      <View 
        key={`slider-${index}-${item.id}`}
        style={[sliderStyles.sliderItemContainer]}
      >
        <TouchableOpacity
          onPress={() => {
            setSelected(index)
            setProductImage(item.images)
          }}
          style={
            isSelected
              ? [
                  sliderStyles.sliderItemSelected,
                  { backgroundColor: isDark ? '#1A1C22' : 'white' },
                ]
              : [sliderStyles.sliderItemUnselected]
          }
        >
          <Image
            style={[
              sliderStyles.sliderImage,
              isSelected
                ? sliderStyles.sliderImageSelected
                : sliderStyles.sliderImageUnselected,
            ]}
            source={item.images}
            onError={(error) => {
              console.warn('Slider image error:', error.nativeEvent.error)
              // Fallback a placeholder en caso de error
              if (isSelected) {
                setProductImage(images.placeholder)
              }
            }}
          />
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View
      style={[
        sliderStyles.container,
        { backgroundColor: isDark ? '#1A1C22' : '#F3F5FB' },
      ]}
    >
      {/* Header */}
      <View style={[sliderStyles.header]}>
        <TouchableOpacity 
          onPress={() => {
            console.log('🔙 Back button with IconBackground pressed');
            if (onBackPress) {
              onBackPress();
            }
          }}
          style={{ zIndex: 1000 }}
        >
          <IconBackground 
            value={<BackLeft />}
            onPress={() => {
              console.log('🔙 IconBackground onPress called');
              if (onBackPress) {
                onBackPress();
              }
            }}
          />
        </TouchableOpacity>
        
        <Text style={[commonStyles.titleText19, sliderStyles.titleText, { color: textColorStyle }]}>
          {details}
        </Text>
        
        <View style={{ width: 40 }} />
      </View>

      {/* Product Image - Mostrar imagen del producto */}
      <View style={{ height: windowHeight(200), justifyContent: 'center', alignItems: 'center' }}>
        <Image
          style={[sliderStyles.productImage]}
          source={productImage}
          onError={(error) => {
            console.warn('Main product image error:', error.nativeEvent.error)
            setProductImage(images.placeholder)
          }}
        />
      </View>

      {/* SOLUCIÓN 1: Image Slider con scroll horizontal funcional */}
      {productImages.length > 1 && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ 
            paddingBottom: 20,
            // IMPORTANTE: Permitir que el contenido se extienda horizontalmente
            paddingRight: windowWidth(100) // Espacio extra para asegurar el scroll
          }}
          style={{
            // Asegurar que el ScrollView tenga espacio suficiente
            flexGrow: 0,
            flexShrink: 0
          }}
        >
          {productImages.map((item: any, index: number) => renderItem(item, index))}
        </ScrollView>
      )}
    </View>
  )
}