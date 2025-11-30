import React from 'react'
import { View } from 'react-native'
import styles from './style.css'

export function DashedBorderComponent() {
  const solidLine = '#aaa'
  return (
    <View style={styles.separator}>
      <View style={[styles.separatorLine, { borderColor: solidLine }]} />
    </View>
  )
}
