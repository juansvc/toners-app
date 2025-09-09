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
    minHeight: 152,
    maxHeight: 152,
    position: 'relative'
  },
  iconContainer: {
    justifyContent: 'center', 
    alignItems: 'center'
  },
  categoryIcon: {
    fontSize: 70,
    textAlign: 'center',
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 25,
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