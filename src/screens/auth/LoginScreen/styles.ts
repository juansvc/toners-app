// src/screens/auth/LoginScreen/styles.ts
import { StyleSheet, Dimensions } from 'react-native';
// Import defined app colors
import appColors from '@src/themes/appColors'; 
// Optional: Import defined app fonts if used
// import { appFonts } from '../../../themes/appFonts';

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
    container: {
        flex: 1, // Occupy all available screen space
        justifyContent: 'center', // Center content vertically
        paddingHorizontal: 30, // Horizontal padding
        backgroundColor: appColors.background, // Background color from theme
    },
    title: {
        fontSize: 28,
        // fontFamily: appFonts.bold, // Apply custom font if available
        fontWeight: 'bold', // Fallback font weight
        color: appColors.text, // Main text color from theme
        textAlign: 'center', // Center align the title
        marginBottom: 40, // Space below the title
    },
    input: {
        height: 50,
        backgroundColor: appColors.inputBackground || appColors.white, // Input field background
        borderRadius: 8,
        paddingHorizontal: 15,
        fontSize: 16,
        color: appColors.text, // Text color inside input
        marginBottom: 20, // Space below each input field
        borderWidth: 1,
        borderColor: appColors.border || '#DDD', // Border color
        // fontFamily: appFonts.regular, // Apply custom font if available
    },
    button: {
        backgroundColor: appColors.primary, // Primary button color from theme
        paddingVertical: 14, // Vertical padding inside button
        borderRadius: 8,
        alignItems: 'center', // Center button text horizontally
        marginTop: 15, // Space above the button
        // Optional: Add shadow for elevation effect
        elevation: 2, // Android shadow
        shadowColor: '#000', // iOS shadow
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
    },
    buttonText: {
        color: appColors.white, // Button text color
        fontSize: 18,
        // fontFamily: appFonts.semiBold, // Apply custom font if available
        fontWeight: '600', // Fallback font weight
    },
    loader: {
        marginTop: 20, // Space above the loading indicator
    },
    linkText: { // Style for optional links (e.g., Forgot Password)
        color: appColors.primary,
        textAlign: 'center',
        marginTop: 15,
        // fontFamily: appFonts.medium, // Apply custom font if available
        fontSize: 14,
    }
});