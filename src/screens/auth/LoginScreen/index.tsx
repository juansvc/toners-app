// src/screens/auth/LoginScreen/index.tsx
import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
// Assuming AuthContainer is a shared layout component, otherwise use View
import { AuthContainer } from '../../../commonComponents';
// Import defined application colors for consistency
import appColors from '@src/themes/appColors';
// Import authentication service functions
import { loginUser, getMe } from '../../../services/authService'; // Adjust path if needed
// Import styles from the separate stylesheet
import { styles } from './styles';
import { useValues } from '@App';

// Optional: Define specific navigation types if using TypeScript extensively
// type NavigationProps = StackNavigationProp<AppStackParamList, 'Login'>;

const LoginScreen = () => {
    // State variables for user input
    const [user, setUser] = useState(''); // Stores username/DNI input
    const [passwd, setPasswd] = useState(''); // Stores password input
    // State variable for loading indicator
    const [loading, setLoading] = useState(false);
    // Navigation hook
    const navigation = useNavigation();
    const { setIsAuthenticated } = useValues();

    // Handles the login button press action
    const handleLogin = async () => {
        // Basic input validation
        if (!user || !passwd) {
            Alert.alert('Error', 'Please enter both username and password.');
            return; // Stop execution if validation fails
        }

        setLoading(true); // Show loading indicator

        try {
            // Call the login service function
            await loginUser(user, passwd);

            // Optionally, fetch user data immediately after successful login
            await getMe();
            setIsAuthenticated(true);

            // Notify user of success
            Alert.alert('¡Bienvenido!', 'Inicio de sesión correcto.');

            // Reset navigation stack to the main app screen ('Home')
            // Prevents navigating back to the login screen
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }], // O 'Drawer' si es el nombre directo del stack principal
            });

        } catch (error: any) {
            // Handle errors from loginUser or getMe
            console.error('Login process error:', error);
            Alert.alert('Login Error', error.message || 'An unexpected error occurred. Please try again.');
            setIsAuthenticated(false);
        } finally {
            // Ensure loading indicator is hidden regardless of outcome
            setLoading(false);
        }
    };

    // Render the login screen UI
    return (
        // Use AuthContainer or a styled View for layout
        <View style={styles.container}>
            {/* Screen Title */}
            <Text style={styles.title}>Iniciar Sesión</Text>

            {/* Username/DNI Input */}
            <TextInput
                placeholder="Cédula o correo electrónico"
                value={user}
                onChangeText={setUser} // Update state on text change
                style={styles.input}
                placeholderTextColor={appColors.subtext} // Placeholder text color
                keyboardType="default" // Allow alphanumeric input
                autoCapitalize="none" // Prevent automatic capitalization
                autoCorrect={false} // Disable autocorrect
            />

            {/* Password Input */}
            <TextInput
                placeholder="Contraseña"
                value={passwd}
                onChangeText={setPasswd} // Update state on text change
                secureTextEntry // Mask password characters
                style={styles.input}
                placeholderTextColor={appColors.subtext}
            />

            {/* Conditional rendering: Show loader or login button */}
            {loading ? (
                <ActivityIndicator size="large" color={appColors.primary} style={styles.loader} />
            ) : (
                // Custom styled button using TouchableOpacity
                <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                     <Text style={styles.buttonText}>Iniciar Sesión</Text>  
                </TouchableOpacity>

                // Alternative: Basic React Native Button
                // <View style={{ marginTop: 10 }}>
                //   <Button title="Sign In" onPress={handleLogin} color={appColors.primary} disabled={loading}/>
                // </View>
            )}

           {/* Optional links for password recovery or registration */}
           {/* <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={styles.linkText}>Forgot Password?</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                 <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
            </TouchableOpacity> */}
        </View>
    );
};

export default LoginScreen; // Export component for use in navigation