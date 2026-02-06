// src/components/common/ProductSkeleton.tsx

import { useValues } from '@src/context/valuesContext'
import { external } from '@src/style/external.css'
import { windowWidth } from '@src/themes/appConstant'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

export function ProductCardSkeleton() {
  const { isDark } = useValues()
  const animatedValue = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [])

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  })

  const skeletonColor = isDark ? '#2A2C32' : '#E0E0E0'
  const backgroundColor = isDark ? '#1E1E1E' : '#FFFFFF'

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Animated.View
        style={[
          styles.imageSkeleton,
          { backgroundColor: skeletonColor, opacity },
        ]}
      />

      <View style={[external.p_10]}>
        <Animated.View
          style={[
            styles.titleSkeleton,
            { backgroundColor: skeletonColor, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.subtitleSkeleton,
            { backgroundColor: skeletonColor, opacity, marginTop: 8 },
          ]}
        />

        <View style={[external.fd_row, external.js_space, external.mt_10]}>
          <Animated.View
            style={[
              styles.priceSkeleton,
              { backgroundColor: skeletonColor, opacity },
            ]}
          />
          <Animated.View
            style={[
              styles.buttonSkeleton,
              { backgroundColor: skeletonColor, opacity },
            ]}
          />
        </View>
      </View>
    </View>
  )
}

export function ProductSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <View
      style={[
        external.fd_row,
        {
          flexWrap: 'wrap',
          paddingHorizontal: windowWidth(12),
          gap: windowWidth(12),
        },
      ]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={{ width: windowWidth(165) }}>
          <ProductCardSkeleton />
        </View>
      ))}
    </View>
  )
}

export function ProductSkeletonHorizontal({ count = 3 }: { count?: number }) {
  return (
    <View style={[external.fd_row, { paddingHorizontal: 10, gap: 12 }]}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={{ width: windowWidth(220) }}>
          <ProductCardSkeleton />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
  },
  imageSkeleton: {
    width: '100%',
    height: 150,
  },
  titleSkeleton: {
    height: 16,
    borderRadius: 4,
    width: '80%',
  },
  subtitleSkeleton: {
    height: 12,
    borderRadius: 4,
    width: '60%',
  },
  priceSkeleton: {
    height: 20,
    borderRadius: 4,
    width: 60,
  },
  buttonSkeleton: {
    height: 32,
    borderRadius: 8,
    width: 32,
  },
})

// Skeleton específico para NewArrivalContainer (horizontal con imagen a la izquierda)
export function NewArrivalSkeleton() {
  const { isDark } = useValues()
  const animatedValue = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [])

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  })

  const skeletonColor = isDark ? '#2A2C32' : '#E0E0E0'
  const backgroundColor = isDark ? '#3D3F45' : '#FFFFFF'

  return (
    <View style={[newArrivalSkeletonStyles.container, { backgroundColor }]}>
      {/* Imagen a la izquierda */}
      <Animated.View
        style={[
          newArrivalSkeletonStyles.imageContainer,
          { backgroundColor: skeletonColor, opacity },
        ]}
      />

      {/* Contenido a la derecha */}
      <View style={newArrivalSkeletonStyles.textContainer}>
        <Animated.View
          style={[
            newArrivalSkeletonStyles.titleSkeleton,
            { backgroundColor: skeletonColor, opacity },
          ]}
        />
        <Animated.View
          style={[
            newArrivalSkeletonStyles.subtitleSkeleton,
            { backgroundColor: skeletonColor, opacity, marginTop: 8 },
          ]}
        />
        <Animated.View
          style={[
            newArrivalSkeletonStyles.priceSkeleton,
            { backgroundColor: skeletonColor, opacity, marginTop: 12 },
          ]}
        />
      </View>
    </View>
  )
}

// Grid de skeletons para NewArrivalContainer
export function NewArrivalSkeletonList({ count = 4 }: { count?: number }) {
  return (
    <View style={{ paddingHorizontal: 10 }}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={{ marginBottom: 10 }}>
          <NewArrivalSkeleton />
        </View>
      ))}
    </View>
  )
}

const newArrivalSkeletonStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    height: 120,
    marginHorizontal: 10,
  },
  imageContainer: {
    width: 120,
    height: '100%',
  },
  textContainer: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  titleSkeleton: {
    height: 16,
    borderRadius: 4,
    width: '80%',
  },
  subtitleSkeleton: {
    height: 12,
    borderRadius: 4,
    width: '60%',
  },
  priceSkeleton: {
    height: 20,
    borderRadius: 4,
    width: 80,
  },
})
