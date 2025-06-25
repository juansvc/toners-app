import React, { useState } from 'react'
import { Image, TouchableOpacity, Text, View, ScrollView } from 'react-native'
import { commonStyles } from '@src/style/commonStyle.css'
import { BackLeft, Heart } from '@src/utils/icon'
import { details } from '@src/constant'
import { external } from '@src/style/external.css'
import images from '@src/utils/images'
import { sliderData } from '../../../../data/productDetailBrand' // IMPORT CORRECTO
import { sliderStyles } from './styles.css'
import { useValues } from '@App'
import { Search } from '@src/assets/icons/search'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { useNavigation } from '@react-navigation/native'
import { IconBackground } from '@src/commonComponents'

interface SliderDetailsProps {
  product?: any
}

export function SliderDetails({ product }: SliderDetailsProps) {
  const [selected, setSelected] = useState(0)
  const [productImage, setProductImage] = useState(images.productImage)
  const { isDark, textColorStyle, iconColorStyle } = useValues()
  const navigation = useNavigation<any>()

  // Usar imágenes del producto si están disponibles, sino usar sliderData
  const productImages = product?.imagenes?.length > 0 
    ? product.imagenes.map((img: string, index: number) => ({ id: index, images: { uri: img } }))
    : sliderData

  const renderItem = (item: any, index: number) => {
    const isSelected = index === selected
    
    return (
      <View 
        key={`slider-${index}-${item.id}`} // KEY ÚNICA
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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <IconBackground value={<BackLeft />} />
        </TouchableOpacity>
        
        <Text style={[commonStyles.titleText19, sliderStyles.titleText, { color: textColorStyle }]}>
          {details}
        </Text>
        
        <View style={[sliderStyles.iconContainer]}>
          <TouchableOpacity style={sliderStyles.iconMargin}>
            <IconBackground value={<Search />} />
          </TouchableOpacity>
          <TouchableOpacity>
            <IconBackground value={<Heart />} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Product Image */}
      <View style={{ height: windowHeight(200), justifyContent: 'center', alignItems: 'center' }}>
        <Image
          style={[sliderStyles.productImage]}
          source={productImage}
          onError={(error) => {
            console.warn('Main product image error:', error.nativeEvent.error)
          }}
        />
      </View>

      {/* Image Slider */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {productImages.map((item: any, index: number) => renderItem(item, index))}
      </ScrollView>
    </View>
  )
}
