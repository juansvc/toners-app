import appColors from '@src/themes/appColors'
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    marginVertical: 2,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  selectedMenuItemText: {
    color: appColors.screenBg,
  },

  selectedMenuItem: {
    backgroundColor: appColors.primary,
    borderRadius: 6,
  },
})

export default styles
