import { windowWidth } from '@src/themes/appConstant'
import React from 'react'
import { Text, View } from 'react-native'

interface PlaceholderImageProps {
  width?: number
  height?: number
  text?: string
}

export function PlaceholderImage({
  width = windowWidth(150),
  height = windowWidth(150),
  text = 'No Image',
}: PlaceholderImageProps) {
  return (
    <View
      style={{
        width,
        height,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
      }}
    >
      <Text
        style={{
          color: '#999',
          fontSize: 12,
          textAlign: 'center',
        }}
      >
        📷{'\n'}
        {text}
      </Text>
    </View>
  )
}
