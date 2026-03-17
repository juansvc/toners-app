import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight } from '@src/themes/appConstant'
import { Text, TouchableOpacity, View } from 'react-native'
import styles from './style.css'

interface HeadingCategoryProps {
  value: string
  seeall?: string
  show?: boolean
  hideSeeAll?: boolean
  onSeeAllPress?: () => void
}

export function HeadingCategory({
  value,
  seeall,
  show = true,
  hideSeeAll = false,
  onSeeAllPress,
}: HeadingCategoryProps) {
  const { textRTLStyle, viewRTLStyle, textColorStyle, t, isDark } = useValues()

  return (
    <View
      style={[
        external.fd_row,
        external.js_space,
        external.ai_center,
        external.mh_20,
        { flexDirection: viewRTLStyle },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={[
            commonStyles.hederH2,
            { color: textColorStyle, textAlign: textRTLStyle },
          ]}
        >
          {t(value)}
        </Text>
      </View>
      {show && !hideSeeAll ? (
        <TouchableOpacity onPress={onSeeAllPress}>
          <Text
            style={[
              commonStyles.subtitleText,
              {
                color: appColors.primary,
                fontSize: windowHeight(14),
                fontWeight: '600',
              },
            ]}
          >
            {seeall ? t(seeall) : ''}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  )
}
