// src/components/categoryContainer/CategoryTreeContainer/styles.ts
import { StyleSheet } from 'react-native';
import { windowHeight, windowWidth } from '@src/themes/appConstant';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 20,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  categoryContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 5,
  },
  categoryContent: {
    padding: 10,
    minHeight: 170,
    maxHeight: 170,
    position: 'relative'
  },
  iconContainer: {
    opacity: 0.6, 
    position: 'absolute', 
    top: 0, 
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center', 
    alignItems: 'center'
  },
  categoryIcon: {
    fontSize: 130,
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
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100%', 
    zIndex: 1
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 25,
  },
  subcategoryCount: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
    padding: 3,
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