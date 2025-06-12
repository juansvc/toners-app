import { StyleSheet } from 'react-native';
import { fontSizes, windowHeight, windowWidth } from '@src/themes/appConstant';
import appColors from '@src/themes/appColors';

const styles = StyleSheet.create({
  sectionContainer: {
    marginVertical: windowHeight(8),
    borderRadius: 15,
    // shadowColor: appColors.shadowColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  
  sectionContent: {
    padding: windowHeight(20),
    borderRadius: 15,
    // shadowColor: appColors.shadowColor,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },

  cardContainer: {
    marginVertical: windowHeight(5),
    borderRadius: 12,
    // shadowColor: appColors.shadowColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },

  cardSelected: {
    shadowColor: '#1196d4',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },

  cardGradient: {
    padding: windowHeight(15),
    borderRadius: 12,
    minHeight: windowHeight(80),
    justifyContent: 'space-between',
  },

  cardType: {
    fontSize: fontSizes.FONT14,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'right',
  },

  cardNumber: {
    fontSize: fontSizes.FONT16,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 2,
  },

  cardStatus: {
    fontSize: fontSizes.FONT12,
    color: 'rgba(255, 255, 255, 0.8)',
  },

  resultContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    padding: windowHeight(15),
    borderRadius: 8,
    maxHeight: windowHeight(200),
    marginTop: windowHeight(10),
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },

  loadingContainer: {
    padding: windowHeight(30),
    borderRadius: 15,
    alignItems: 'center',
    minWidth: windowWidth(200),
  },

  loadingText: {
    color: '#fff',
    fontSize: fontSizes.FONT16,
    fontWeight: '600',
    marginTop: windowHeight(15),
    textAlign: 'center',
  },

  configRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: windowHeight(5),
  },

  configLabel: {
    fontSize: fontSizes.FONT14,
    fontWeight: '500',
    flex: 1,
  },

  configValue: {
    fontSize: fontSizes.FONT14,
    flex: 2,
    textAlign: 'right',
  },

  testButtonContainer: {
    marginVertical: windowHeight(5),
  },

  infoText: {
    fontSize: fontSizes.FONT13,
    lineHeight: 20,
    marginVertical: windowHeight(2),
  },

  warningContainer: {
    backgroundColor: 'rgba(251, 233, 18, 0.2)',
    padding: windowHeight(15),
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#fbe912',
    marginTop: windowHeight(10),
  },

  warningText: {
    fontSize: fontSizes.FONT14,
    fontWeight: '500',
  },

  successContainer: {
    backgroundColor: 'rgba(17, 150, 212, 0.2)',
    padding: windowHeight(15),
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1196d4',
    marginTop: windowHeight(10),
  },

  errorContainer: {
    backgroundColor: 'rgba(213, 8, 128, 0.2)',
    padding: windowHeight(15),
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#d50880',
    marginTop: windowHeight(10),
  },
});

export default styles;