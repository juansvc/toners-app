import { useValues } from '@src/context/valuesContext'
import { external } from '@src/style/external.css'
import {
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import styles from './style.css'

interface HeadingCategoryProps {
  value?: string
}

export function HeadingCategory({ value }: HeadingCategoryProps) {
  const { textColorStyle, viewRTLStyle } = useValues()

  return (
    <View
      style={[
        styles.container,
        external.fd_row,
        external.js_space,
        { flexDirection: viewRTLStyle } as StyleProp<ViewStyle>,
      ]}
    >
      <Text style={[styles.valueText, { color: textColorStyle } as TextStyle]}>
        {value}
      </Text>
    </View>
  )
}
