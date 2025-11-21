import { StyleSheet } from 'react-native';
import { windowHeight, windowWidth } from '@src/themes/appConstant';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    backgroundColor: '#F5F5F5', // Light background for contrast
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
    overflow: 'visible', // Allow shadow to be seen
    marginBottom: 15,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  categoryContent: {
    padding: 8, // Reduced padding
    minHeight: 105, // Slightly reduced height
    maxHeight: 105,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12, // Slightly smaller radius for tighter look
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  categoryImage: {
    width: 75, // Increased from 50
    height: 75, // Increased from 50
    resizeMode: 'contain',
    alignSelf: 'center',
    marginTop: 5, // Reduced margin
  },
  categoryName: {
    fontSize: 9.5, // Slightly smaller text
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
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