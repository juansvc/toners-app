// PRODUCT PAGE TOP
import React, { useState, useEffect } from 'react'
import { Image, TouchableOpacity, Text, View, ScrollView, Modal } from 'react-native'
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
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler'
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated'

interface SliderDetailsProps {
  product?: any
  onBackPress?: () => void
}

export function SliderDetails({ product, onBackPress }: SliderDetailsProps) {
  const [selected, setSelected] = useState(0)
  // CAMBIO 1: Inicializar con la primera imagen del producto o placeholder
  const [productImage, setProductImage] = useState(images.placeholder)
  const [fullscreenVisible, setFullscreenVisible] = useState(false)
  const { isDark, textColorStyle, iconColorStyle } = useValues()

  // Zoom logic
  const scale = useSharedValue(1)
  const savedScale = useSharedValue(1)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const savedTranslateX = useSharedValue(0)
  const savedTranslateY = useSharedValue(0)

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withTiming(1)
        savedScale.value = 1
        translateX.value = withTiming(0)
        translateY.value = withTiming(0)
        savedTranslateX.value = 0
        savedTranslateY.value = 0
      } else {
        savedScale.value = scale.value
      }
    })

  const panGesture = Gesture.Pan()
    .averageTouches(true)
    .onUpdate((e) => {
      if (scale.value > 1) {
        translateX.value = savedTranslateX.value + e.translationX
        translateY.value = savedTranslateY.value + e.translationY
      }
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value
      savedTranslateY.value = translateY.value
    })

  const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }))

  useEffect(() => {
    if (!fullscreenVisible) {
      scale.value = 1
      savedScale.value = 1
      translateX.value = 0
      translateY.value = 0
      savedTranslateX.value = 0
      savedTranslateY.value = 0
    }
  }, [fullscreenVisible])


  // CAMBIO 2: Lógica mejorada para manejar imágenes del producto
  const productImages = React.useMemo(() => {
    if (product?.imagenes?.length > 0) {
      return [...product.imagenes].reverse().map((img: string, index: number) => ({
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
                { backgroundColor: '#1196d4' },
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
        { backgroundColor: 'white' },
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
          Detalles
        </Text>

        <View style={{ width: 40 }} />
      </View>

      {/* Product Image - Mostrar imagen del producto */}
      <TouchableOpacity
        style={{ height: windowHeight(200), justifyContent: 'center', alignItems: 'center' }}
        onPress={() => setFullscreenVisible(true)}
        activeOpacity={0.8}
      >
        <Image
          style={[sliderStyles.productImage]}
          source={productImage}
          onError={(error) => {
            console.warn('Main product image error:', error.nativeEvent.error)
            setProductImage(images.placeholder)
          }}
        />
      </TouchableOpacity>

      {/* SOLUCIÓN 1: Image Slider con scroll horizontal funcional */}
      {productImages.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 20,
            // IMPORTANTE: Permitir que el contenido se extienda horizontalmente
            paddingRight: windowWidth(100), // Espacio extra para asegurar el scroll
            justifyContent: 'center',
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

      {/* Modal de fullscreen con zoom */}
      <Modal
        visible={fullscreenVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFullscreenVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' }}>
          <View style={{ position: 'absolute', top: 40, right: 20, zIndex: 1000 }}>
            <TouchableOpacity
              onPress={() => setFullscreenVisible(false)}
              style={{ padding: 10, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 }}
            >
              <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>×</Text>
            </TouchableOpacity>
          </View>

          <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <GestureDetector gesture={composedGesture}>
                <Animated.Image
                  style={[
                    { width: windowWidth(400), height: windowHeight(400) },
                    animatedStyle
                  ]}
                  source={productImage}
                  resizeMode="contain"
                />
              </GestureDetector>
            </View>
          </GestureHandlerRootView>

          {/* Carrusel en fullscreen */}
          {productImages.length > 1 && (
            <View style={{ position: 'absolute', bottom: 20, left: 0, right: 0 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: 20,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {productImages.map((item: any, index: number) => (
                  <TouchableOpacity
                    key={`fullscreen-${index}`}
                    onPress={() => {
                      setSelected(index)
                      setProductImage(item.images)
                    }}
                    style={{
                      marginHorizontal: 5,
                      borderWidth: index === selected ? 2 : 0,
                      borderColor: '#1196d4',
                      borderRadius: 8,
                      padding: 2
                    }}
                  >
                    <Image
                      style={{ width: 60, height: 60, borderRadius: 6 }}
                      source={item.images}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </View>
  )
}