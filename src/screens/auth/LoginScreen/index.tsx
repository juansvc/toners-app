// src/screens/auth/LoginScreen/index.tsx

import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
// Import defined application colors for consistency
import appColors from '@src/themes/appColors'
import { BackLeft, EyesHide, EyesShow } from '@src/utils/icon' // Import icons
import { usePostHog } from 'posthog-react-native'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
// Import authentication service functions
import { getMe, loginUser } from '../../../services/authService' // Adjust path if needed
// Import styles from the separate stylesheet
import { styles } from './styles'

// Optional: Define specific navigation types if using TypeScript extensively
// type NavigationProps = StackNavigationProp<AppStackParamList, 'Login'>;

const LoginScreen = () => {
  // State variables for user input
  const [user, setUser] = useState('') // Stores username/DNI input
  const [passwd, setPasswd] = useState('') // Stores password input
  // State variable for loading indicator
  const [loading, setLoading] = useState(false)
  // State for password visibility
  const [showPassword, setShowPassword] = useState(false)
  // Navigation hook
  const navigation = useNavigation()
  const { setIsAuthenticated, isDark, bgFullStyle, textColorStyle } =
    useValues()
  const posthog = usePostHog()

  // Handles the login button press action
  const handleLogin = async () => {
    // Basic input validation
    if (!user || !passwd) {
      Alert.alert('Error', 'Please enter both username and password.')
      return // Stop execution if validation fails
    }

    setLoading(true) // Show loading indicator

    try {
      // Call the login service function
      await loginUser(user, passwd)

      // Optionally, fetch user data immediately after successful login
      const userData = await getMe()
      setIsAuthenticated(true)

      posthog.identify(user, {
        $set: {
          name: userData?.cliente,
          email: userData?.email,
          dni: userData?.dni,
        },
        $set_once: { first_login_date: new Date().toISOString() },
      })
      posthog.capture('user_logged_in')

      // Notify user of success
      Alert.alert('¡Bienvenido!', 'Inicio de sesión correcto.', [
        {
          text: 'OK',
          onPress: () => {
            if (navigation.canGoBack()) {
              navigation.goBack()
            }
          }
        }
      ])
    } catch (error: any) {
      console.error('Login process error:', error.message)

      const normalizedMessage = error.message
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()

      if (normalizedMessage.includes('no existe usuario')) {
        Alert.alert(
          '¿No tienes una cuenta?',
          'Este usuario no está registrado. ¿Quieres crear una cuenta?',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Crear Cuenta',
              onPress: () => navigation.navigate('Register' as never),
            },
          ],
        )
      } else {
        // Para errores de red ("Error de conexión...") o cualquier otro
        Alert.alert('Error de inicio de sesión', error.message)
      }
      setIsAuthenticated(false)
    } finally {
      // Ensure loading indicator is hidden regardless of outcome
      setLoading(false)
    }
  }

  // Render the login screen UI
  return (
    // Use AuthContainer or a styled View for layout
    <View style={[styles.container, { backgroundColor: bgFullStyle }]}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          position: 'absolute',
          top: 50,
          left: 20,
          zIndex: 10,
          padding: 10,
        }}
      >
        <BackLeft />
      </TouchableOpacity>
      {/* Screen Title */}
      <Text style={[styles.title, { color: textColorStyle }]}>
        Iniciar Sesión
      </Text>

      {/* Username/DNI Input */}
      <TextInput
        placeholder="Cédula o correo electrónico"
        value={user}
        onChangeText={setUser} // Update state on text change
        style={[
          styles.input,
          {
            color: textColorStyle,
            backgroundColor: isDark
              ? appColors.darkBackground
              : appColors.white,
            borderColor: isDark ? '#333' : '#DDD',
          },
        ]}
        placeholderTextColor="#888" // Placeholder text color
        keyboardType="default" // Allow alphanumeric input
        autoCapitalize="none" // Prevent automatic capitalization
        autoCorrect={false} // Disable autocorrect
      />

      {/* Password Input */}
      <View style={{ position: 'relative' }}>
        <TextInput
          placeholder="Contraseña"
          value={passwd}
          onChangeText={setPasswd} // Update state on text change
          secureTextEntry={!showPassword} // Mask password characters
          style={[
            styles.input,
            {
              color: textColorStyle,
              backgroundColor: isDark
                ? appColors.darkBackground
                : appColors.white,
              borderColor: isDark ? '#333' : '#DDD',
            },
          ]}
          placeholderTextColor="#888"
        />
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          style={{ position: 'absolute', right: 15, top: 15 }}
        >
          {showPassword ? <EyesShow color={textColorStyle} /> : <EyesHide color={textColorStyle} />}
        </TouchableOpacity>
      </View>

      {/* Conditional rendering: Show loader or login button */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color={appColors.primary}
          style={styles.loader}
        />
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        </TouchableOpacity>

        // Alternative: Basic React Native Button
        // <View style={{ marginTop: 10 }}>
        //   <Button title="Sign In" onPress={handleLogin} color={appColors.primary} disabled={loading}/>
        // </View>
      )}

      {/* Optional links for password recovery or registration */}
      {/* Forgot Password Link */}
      <TouchableOpacity
        onPress={() => navigation.navigate('ForgotPassword' as never)}
      >
        <Text style={styles.linkText}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Register' as never)}
      >
        <Text style={styles.linkText}>¿No tienes una cuenta? Regístrate</Text>
      </TouchableOpacity>
    </View>
  )
}

export default LoginScreen // Export component for use in navigation
