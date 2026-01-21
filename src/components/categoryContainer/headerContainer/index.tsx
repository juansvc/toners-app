import { Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import { Notification } from '@src/utils/icon'
import { useValues } from '@src/context/valuesContext'
import { useNavigation } from '@react-navigation/native'
import { IconBackground } from '@src/commonComponents'

export function HeaderContainer() {
  const { textColorStyle, viewRTLStyle, t } = useValues()
  const navigation = useNavigation<any>()
  return (
    <View>
      <View
        style={[
          external.fd_row,
          external.ai_center,
          { flexDirection: viewRTLStyle },
        ]}
      >
        <Text
          style={[
            commonStyles.titleText19,
            external.ti_center,
            external.fg_1,
            {
              color: textColorStyle,
              fontSize: fontSizes.FONT21,
              marginLeft: windowHeight(30),
            },
          ]}
        >
          {t('transData.categories')}
        </Text>
      </View>
    </View>
  )
}
