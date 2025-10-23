import { StyleSheet } from 'react-native'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'

const styles = StyleSheet.create({
  imgContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: windowHeight(7),
    paddingVertical: windowHeight(14),
  },
  img: {
    resizeMode: 'contain',
    height: windowHeight(72),
    width: windowWidth(140),
  },
  viewContainer: {
    alignSelf: 'center',
    alignItems: 'center',
    alignContent: 'center',
    marginBottom: windowHeight(10),
    overflow: 'visible',
  },
  menuItemContent: {
    borderRadius: 10,
    width: '100%',
    elevation: 5, // Further increased Android shadow
    borderWidth: 0.5,
    borderColor: '#efefef',
    // Significantly enhanced iOS shadow properties
    shadowColor: '#000',
    shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    backgroundColor: '#FFFFFF', // Background color for shadow visibility
    minHeight: windowHeight(160),
  },
})

export default styles
