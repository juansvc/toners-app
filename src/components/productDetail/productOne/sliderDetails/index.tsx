// PRODUCT PAGE TOP

import { useNavigation } from '@react-navigation/native'
import { Search } from '@src/assets/icons/search'
import { IconBackground } from '@src/commonComponents'
import { FavoriteButton } from '@src/components/cartComponents'
import { details } from '@src/constant'
import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { BackLeft, Heart } from '@src/utils/icon'
import images from '@src/utils/images'
import React, { useEffect, useState } from 'react'
import {
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { sliderData } from '../../../../data/productDetailBrand'
import { sliderStyles } from './styles.css'

interface SliderDetailsProps {
  product?: any
  onBackPress?: () => void
}

export function SliderDetails({ product, onBackPress }: SliderDetailsProps) {
  const [selected, setSelected] = useState(0)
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

  // 1. Define productImages first so it can be used in handleSwipe
  const productImages = React.useMemo(() => {
    if (product?.imagenes?.length > 0) {
      return [...product.imagenes]
        .reverse()
        .map((img: string, index: number) => ({
          id: index,
          images: { uri: img },
        }))
    }

    if (product?.image) {
      return [
        {
          id: 0,
          images: { uri: product.image },
        },
      ]
    }

    return [
      {
        id: 0,
        images: images.placeholder,
      },
    ]
  }, [product])

  // 2. Handle swipe logic
  const handleSwipe = (direction: 'left' | 'right') => {
    if (direction === 'left') {
      // Next image
      if (selected < productImages.length - 1) {
        const nextIndex = selected + 1
        setSelected(nextIndex)
        setProductImage(productImages[nextIndex].images)
      }
    } else {
      // Previous image
      if (selected > 0) {
        const prevIndex = selected - 1
        setSelected(prevIndex)
        setProductImage(productImages[prevIndex].images)
      }
    }
  }

  // 3. Gestures
  const pinchGesture = Gesture.Pinch()
    .onUpdate(e => {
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
    .onUpdate(e => {
      if (scale.value > 1) {
        translateX.value = savedTranslateX.value + e.translationX
        translateY.value = savedTranslateY.value + e.translationY
      }
    })
    .onEnd(e => {
      if (scale.value > 1) {
        savedTranslateX.value = translateX.value
        savedTranslateY.value = translateY.value
      } else {
        // Handle swipe when not zoomed
        if (Math.abs(e.translationX) > 50) {
          if (e.translationX < 0) {
            runOnJS(handleSwipe)('left')
          } else {
            runOnJS(handleSwipe)('right')
          }
        }
      }
    })

  const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }))

  // 4. Effects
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
            onError={error => {
              console.warn('Slider image error:', error.nativeEvent.error)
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
    <View style={[sliderStyles.container, { backgroundColor: 'white' }]}>
      {/* Header */}
      <View style={[sliderStyles.header]}>
        <TouchableOpacity
          onPress={() => {
            console.log('🔙 Back button with IconBackground pressed')
            if (onBackPress) {
              onBackPress()
            }
          }}
          style={{ zIndex: 1000 }}
        >
          <IconBackground
            value={<BackLeft />}
            onPress={() => {
              console.log('🔙 IconBackground onPress called')
              if (onBackPress) {
                onBackPress()
              }
            }}
          />
        </TouchableOpacity>

        <Text
          style={[
            commonStyles.titleText19,
            sliderStyles.titleText,
            { color: textColorStyle },
          ]}
        >
          Detalles
        </Text>

        <View style={{ width: 40 }} />
      </View>

      {/* Product Image - Mostrar imagen del producto */}
      <TouchableOpacity
        style={{
          height: windowHeight(200),
          justifyContent: 'center',
          alignItems: 'center',
        }}
        onPress={() => setFullscreenVisible(true)}
        activeOpacity={0.8}
      >
        <Image
          style={[sliderStyles.productImage]}
          source={productImage}
          onError={error => {
            console.warn('Main product image error:', error.nativeEvent.error)
            setProductImage(images.placeholder)
          }}
        />
      </TouchableOpacity>

      {/* Image Slider con scroll horizontal funcional */}
      {productImages.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 20,
            paddingRight: windowWidth(100),
            justifyContent: 'center',
          }}
          style={{
            flexGrow: 0,
            flexShrink: 0,
          }}
        >
          {productImages.map((item: any, index: number) =>
            renderItem(item, index),
          )}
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
          <View
            style={{ position: 'absolute', top: 40, right: 20, zIndex: 1000 }}
          >
            <TouchableOpacity
              onPress={() => setFullscreenVisible(false)}
              style={{
                padding: 10,
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 20,
              }}
            >
              <Text
                style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}
              >
                ×
              </Text>
            </TouchableOpacity>
          </View>

          <GestureHandlerRootView style={{ flex: 1 }}>
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <GestureDetector gesture={composedGesture}>
                <Animated.Image
                  style={[
                    { width: windowWidth(400), height: windowHeight(400) },
                    animatedStyle,
                  ]}
                  source={productImage}
                  resizeMode="contain"
                />
              </GestureDetector>
            </View>
          </GestureHandlerRootView>

          {/* Carrusel en fullscreen */}
          {productImages.length > 1 && (
            <View
              style={{ position: 'absolute', bottom: 20, left: 0, right: 0 }}
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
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
                      padding: 2,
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
