import { useNavigation } from '@react-navigation/native'
import { IconBackground } from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { useCart } from '@src/services/cartService'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { windowHeight } from '@src/themes/appConstant'
import { Drawer, Heart, Notification, Offer } from '@src/utils/icon'
import images from '@src/utils/images'
import React, { FC } from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'
import styles from './style.css'

interface HeaderContainerProps {
  onPress?: () => void
}

export function HeaderContainer({ onPress }: HeaderContainerProps) {
  const navigation = useNavigation<any>()
  const { favorites } = useCart()
  const { textColorStyle, viewRTLStyle, t } = useValues()

  return (
    <View
      style={[
        external.fd_row,
        external.ai_center,
        external.js_space,
        external.ph_20,
        { flexDirection: viewRTLStyle },
      ]}
    >
      <View
        style={[
          external.fd_row,
          external.ai_center,
          { flexDirection: viewRTLStyle },
        ]}
      >
        <IconBackground
          value={<Drawer />}
          onPress={onPress}
          backgroundColor="#ffffff"
        />
      </View>
      <View style={[external.fd_row, external.ai_center]}>
        <TouchableOpacity
          onPress={() => navigation.navigate('MyWhishList')}
          activeOpacity={0.7}
          style={{ padding: 10 }}
        >
          <Heart color={favorites.length > 0 ? '#FF4444' : undefined} />
        </TouchableOpacity>
      </View>
    </View>
  )
}
