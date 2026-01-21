import { Text, TouchableOpacity, View } from 'react-native'
import React, { FC } from 'react'
import styles from './style.css'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { useValues } from '@src/context/valuesContext'
import { LinearGradient } from 'expo-linear-gradient'

interface NavigationButtonProps {
  title?: string
  onPress?: () => void
  gray?: boolean
  value?: React.ReactNode
  color?: string
  backgroundColor?: string
  borderWidth?: number
  borderColor?: string
  disabled?: boolean
}

export function NavigationButton({
  title,
  onPress,
  gray = false,
  value,
  color,
  backgroundColor,
  borderWidth,
  borderColor,
  disabled = false,
}: NavigationButtonProps) {
  const { isDark, linearColorStyleTwo, linearColorStyle } = useValues()
  return (
    <View>
      {isDark ? (
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          disabled={disabled}
          style={[
            styles.linearGradient,
            {
              backgroundColor: backgroundColor,
              borderWidth: borderWidth,
              borderColor: borderColor,
              opacity: disabled ? 0.6 : 1,
            },
          ]}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={isDark ? linearColorStyleTwo : ['white', 'white']}
            style={[styles.cardContainer]}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={[styles.menuItemContent]}
            >
              <View style={[gray ? styles.icon : null]}>
                {gray && (
                  <View style={[external.mh_5, external.mt_2]}>{value}</View>
                )}
                <Text style={[commonStyles.titleText19, { color: color }]}>
                  {title}
                </Text>
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          disabled={disabled}
          style={[
            styles.linearGradient,
            {
              backgroundColor: backgroundColor,
              borderWidth: borderWidth,
              borderColor: borderColor,
              opacity: disabled ? 0.6 : 1,
            },
          ]}
        >
          <View style={[gray ? styles.icon : null]}>
            {gray && (
              <View style={[external.mh_5, external.mt_2]}>{value}</View>
            )}
            <Text style={[commonStyles.titleText19, { color: color }]}>
              {title}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  )
}
