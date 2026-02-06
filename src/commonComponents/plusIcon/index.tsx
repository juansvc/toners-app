import { Plus } from '@src/utils/icon'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { View } from 'react-native'
import styles from './style.css'

export function PlusIcon() {
  return (
    <View>
      <LinearGradient style={styles.container} colors={['#5385FC', '#355FE9']}>
        <Plus />
      </LinearGradient>
    </View>
  )
}
