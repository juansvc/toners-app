// src/screens/paymentezTest/styles.css.ts
import { StyleSheet } from 'react-native';
import { fontSizes } from '@src/themes/appConstant';

export default StyleSheet.create({
  sectionContainer: {
    borderRadius: 8,
    padding: 1,
    overflow: 'hidden',
  },
  sectionContent: {
    padding: 15,
    borderRadius: 8,
  },
  cardContainer: {
    padding: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: '#1196d4',
    backgroundColor: 'rgba(17, 150, 212, 0.1)',
  },
  cardText: {
    fontSize: fontSizes.FONT16,
    fontWeight: '600',
  },
  cardToken: {
    fontSize: fontSizes.FONT12,
    opacity: 0.7,
    marginTop: 4,
  },
  resultText: {
    fontSize: fontSizes.FONT12,
    fontFamily: 'monospace',
    backgroundColor: 'rgba(0,0,0,0.1)',
    padding: 10,
    borderRadius: 4,
  },
});