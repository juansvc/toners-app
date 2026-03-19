import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    width: windowWidth(125),
    height: windowHeight(40),
    justifyContent: 'center',
    marginHorizontal: windowHeight(7.5),
    marginVertical: windowHeight(5),
    borderRadius: 8,
    overflow: 'hidden',
  },
  menuItemContent: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
})

export default styles
