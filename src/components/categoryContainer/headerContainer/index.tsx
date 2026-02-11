import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import { Text, View } from 'react-native'

export function HeaderContainer() {
  const { textColorStyle, viewRTLStyle, t } = useValues()
  const _navigation = useNavigation<any>()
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
