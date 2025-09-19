import { StyleSheet } from 'react-native'
import { windowHeight, windowWidth } from '@src/themes/appConstant'

const styles = StyleSheet.create({
  container: {
    width: windowWidth(125),
    height: windowHeight(40),
    justifyContent: 'center',
    marginHorizontal: windowHeight(7.5),
    marginVertical: windowHeight(5),
  },
  menuItemContent: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default styles
