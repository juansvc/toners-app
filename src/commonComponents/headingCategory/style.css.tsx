import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { fontSizes } from '@src/themes/appConstant'
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    ...external.ai_center,
  },
  valueText: {
    fontSize: fontSizes.FONT21,
    color: appColors.titleText,
    fontFamily: 'bold',
  },
  seeAllText: {
    color: appColors.primary,
    fontSize: fontSizes.FONT17,
    fontFamily: 'bold',
  },
})

export default styles
