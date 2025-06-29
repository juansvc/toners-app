// src/screens/paymentezTest/styles.css.ts
import { StyleSheet } from 'react-native';
import { windowHeight, windowWidth } from '@src/themes/appConstant';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  sectionContainer: {
    marginVertical: 10,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  sectionContent: {
    padding: 20,
    borderRadius: 12,
  },
  cardContainer: {
    marginVertical: 8,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    overflow: 'hidden',
  },
  cardSelected: {
    elevation: 4,
    shadowOpacity: 0.2,
    transform: [{ scale: 1.02 }],
  },
  cardGradient: {
    padding: 16,
    borderRadius: 12,
    minHeight: 80,
    justifyContent: 'space-between',
  },
  cardType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
    opacity: 0.9,
  },
  cardNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    letterSpacing: 1,
  },
  cardStatus: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
  },
  resultContainer: {
    marginTop: 20,
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultText: {
    fontSize: 14,
    marginBottom: 5,
  },
  configRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 5,
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  configValue: {
    fontSize: 14,
    fontFamily: 'monospace',
  },
});

export default styles;