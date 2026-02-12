import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { fontSizes, windowHeight, windowWidth } from '@src/themes/appConstant'
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: windowHeight(1),
    borderRadius: windowHeight(10),
    borderWidth: windowHeight(0.6),
    borderColor: '#EDF0FF',
    backgroundColor: '#fff',
    marginBottom: windowHeight(3),
  },
  imageContainer: {
    height: windowHeight(75),
    width: windowWidth(75),
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: windowWidth(75),
    height: windowHeight(75),
    resizeMode: 'contain',
  },
  textContainer: {
    ...external.mh_8,
  },
  title: {
    width: '75%',
    color: appColors.titleText,
    fontSize: fontSizes.FONT19,
    lineHeight: fontSizes.FONT19 * 1.3,
    height: fontSizes.FONT19 * 1.3 * 3,
  },
  ratingContainer: {
    ...external.fd_row,
    ...external.ai_center,
  },
  ratingText: {
    ...commonStyles.subtitleText,
    ...external.mh_2,
    ...external.mt_3,
    color: '#FB9927',
    fontFamily: 'bold',
  },
  subtitle: {
    ...commonStyles.subtitleText,
  },
  priceContainer: {
    ...external.fd_row,
    ...external.ai_center,
    ...external.mt_5,
  },
  price: {
    ...commonStyles.titleText19,
    fontSize: fontSizes.FONT21,
    fontFamily: 'semiBold',
  },
  underlinePrice: {
    ...commonStyles.subtitleText,
    ...external.mh_2,
    textDecorationLine: 'line-through',
  },
  newArrivalContainer: {
    ...external.ph_20,
  },
  linearBorderStyle: {
    width: windowHeight(22),
    height: windowHeight(22),
    borderRadius: windowHeight(25),
    alignItems: 'center',
    justifyContent: 'center',
  },
  showLinear: {
    width: 40,
    backgroundColor: appColors.bgLayer,
    position: 'absolute',
    right: 0,
    bottom: -20,
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 5,
  },
  menuItemContent: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: windowHeight(10),
    paddingVertical: windowHeight(10),
    borderRadius: windowHeight(10),
  },
})

export default styles
