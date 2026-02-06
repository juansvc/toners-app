import { commonStyles } from '@src/style/commonStyle.css'
import appColors from '@src/themes/appColors'
import { fontSizes } from '@src/themes/appConstant'
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  text: {
    ...commonStyles.titleText19,
    textDecorationLine: 'underline',
    color: appColors.primary,
    fontSize: fontSizes.FONT17,
  },
})

export default styles
