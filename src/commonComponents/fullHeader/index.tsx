import { Text, TouchableOpacity, View } from 'react-native'
import React, { FC } from 'react'
import { BackLeft } from '@src/utils/icon'
import styles from './style.css'
import { useValues } from '@src/context/valuesContext'
import { LinearGradient } from 'expo-linear-gradient'

interface FullHeaderProps {
  onpressBack?: () => void
  modelPress?: () => void
  value?: React.ReactNode
  title?: string
  show?: boolean
  text?: React.ReactNode
}

export function FullHeader({
  onpressBack,
  modelPress,
  value,
  title,
  show,
  text,
}: FullHeaderProps) {
  const {
    linearColorStyle,
    textColorStyle,
    linearColorStyleTwo,
    viewRTLStyle,
    imageRTLStyle,
  } = useValues()

  return (
    <View style={[styles.container, { flexDirection: viewRTLStyle }]}>
      <TouchableOpacity
        onPress={onpressBack}
        style={{ transform: [{ scale: imageRTLStyle }] }}
      >
        <BackLeft />
      </TouchableOpacity>
      <Text style={[styles.titleText, { color: textColorStyle }]}>{title}</Text>
      {show && (
        <View>{text}</View>
      )}
    </View>
  )
}
