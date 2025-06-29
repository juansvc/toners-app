// src/components/categoryContainer/CategoryTreeContainer/styles.ts
import { StyleSheet } from 'react-native';
import { windowHeight, windowWidth } from '@src/themes/appConstant';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 30,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  categoryContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
  },
  categoryContent: {
    borderRadius: 12,
    padding: 15,
    minHeight: 170,
    maxHeight: 170,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  categoryIcon: {
    fontSize: 48,
    textAlign: 'center',
  },
  groupBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupBadgeText: {
    fontSize: 10,
    color: 'white',
  },
  categoryInfo: {
    flex: 1,
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 18,
  },
  subcategoryCount: {
    fontSize: 11,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 2,
  },
  productCount: {
    fontSize: 11,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 4,
  },
  groupIndicator: {
    backgroundColor: 'rgba(0, 123, 255, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  groupIndicatorText: {
    fontSize: 10,
    color: '#007BFF',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007BFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default styles;