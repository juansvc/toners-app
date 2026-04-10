// src/screens/auth/RegisterScreen/index.tsx

import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import { createAccount } from '@src/services/authService'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { BackLeft, EyesHide, EyesShow } from '@src/utils/icon'
import {
  getUserType,
  validateCedula,
  validateEmail,
} from '@src/utils/validation'
import { usePostHog } from 'posthog-react-native'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { PasswordValidator } from '@src/components/common/PasswordValidator'
import { InputCheck } from '@src/utils/icon'
import { styles } from '../LoginScreen/styles'

export function RegisterScreen() {
  const navigation = useNavigation()

  const [formData, setFormData] = useState({
    cedula: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({
    cedula: '',
    password: '',
    confirmPassword: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { setIsAuthenticated, isDark, bgFullStyle, textColorStyle } =
    useValues()
  const posthog = usePostHog()

  // Validar contraseña
  const validatePassword = (password: string): string => {
    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres'
    }
    if (!/[A-Z]/.test(password)) {
      return 'Debe contener al menos una mayúscula'
    }
    if (!/[a-z]/.test(password)) {
      return 'Debe contener al menos una minúscula'
    }
    return ''
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validateForm = (): boolean => {
    const newErrors = {
      cedula: '',
      password: '',
      confirmPassword: '',
    }

    if (!formData.cedula) {
      newErrors.cedula = 'Cédula o correo es requerido'
    } else {
      const type = getUserType(formData.cedula)
      if (type === 'ci') {
        if (!validateCedula(formData.cedula)) {
          newErrors.cedula = 'Cédula inválida'
        }
      } else {
        const emailError = validateEmail(formData.cedula)
        if (emailError) {
          newErrors.cedula = emailError
        }
      }
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida'
    } else {
      const passwordError = validatePassword(formData.password)
      if (passwordError) {
        newErrors.password = passwordError
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirma tu contraseña'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden'
    }

    setErrors(newErrors)
    return (
      !newErrors.cedula && !newErrors.password && !newErrors.confirmPassword
    )
  }

  const handleRegister = async () => {
    if (!validateForm()) return

    setIsLoading(true)

    try {
      const result = await createAccount(formData.cedula, formData.password)

      if (result.success) {
        posthog.identify(formData.cedula, {
          $set: {
            name: result.userData?.name,
            email: result.userData?.email,
          },
          $set_once: { signup_date: new Date().toISOString() },
        })
        posthog.capture('user_signed_up')
        Alert.alert('✅ ¡Registro exitoso!', result.message, [
          {
            text: 'Continuar',
            onPress: () => {
              setIsAuthenticated(true)
            },
          },
        ])
      } else if (result.needsValidation) {
        Alert.alert('📧 Validación requerida', result.message, [
          {
            text: 'Entendido',
            onPress: () => navigation.goBack(),
          },
        ])
      } else {
        const normalizedMessage = result.message
          .toLowerCase()
          .normalize('NFD') // Separa los acentos de las letras (á -> a´)
          .replace(/[\u0300-\u036f]/g, '') // Elimina los acentos
          .trim()

        if (
          normalizedMessage.includes('cuenta ya existe') ||
          normalizedMessage.includes('user already exists')
        ) {
          Alert.alert(
            '¡Parece que ya tienes una cuenta!',
            '¿Quieres iniciar sesión?',
            [
              {
                text: 'Cancelar',
                style: 'cancel',
              },
              {
                text: 'Iniciar Sesión',
                onPress: () => navigation.navigate('Login' as never),
              },
            ],
          )
        } else {
          // Si es cualquier otro error, muestra el mensaje genérico
          Alert.alert('❌ Error', result.message)
        }
      }
    } catch (error: any) {
      console.error('Error en registro:', error)
      Alert.alert(
        '❌ Error al crear cuenta',
        'Ocurrió un error inesperado. Inténtalo de nuevo.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgFullStyle }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[external.ph_20, external.pt_15]}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[external.mb_20]}
          >
            <BackLeft />
          </TouchableOpacity>

          <Text
            style={[styles.title, { marginBottom: 8, color: textColorStyle }]}
          >
            Crear cuenta
          </Text>
          <Text style={[styles.linkText, { marginBottom: 32, marginTop: 0 }]}>
            Completa los datos para registrarte
          </Text>

          {/* Campo de Cédula */}
          <TextInput
            style={[
              styles.input,
              errors.cedula && { borderColor: '#FF6B6B', borderWidth: 2 },
              {
                color: textColorStyle,
                backgroundColor: isDark
                  ? appColors.darkBackground
                  : appColors.white,
                borderColor: isDark ? '#333' : '#DDD',
              },
            ]}
            placeholder="Cédula o correo electrónico"
            placeholderTextColor="#888"
            value={formData.cedula}
            onChangeText={value => handleChange('cedula', value)}
            keyboardType="default"
            autoCapitalize="none"
          />
          {errors.cedula ? (
            <Text
              style={{
                color: '#FF6B6B',
                fontSize: 12,
                marginTop: -15,
                marginBottom: 15,
              }}
            >
              {errors.cedula}
            </Text>
          ) : null}

          {/* Campo de Contraseña */}
          <View style={{ position: 'relative' }}>
            <TextInput
              style={[
                styles.input,
                errors.password && { borderColor: '#FF6B6B', borderWidth: 2 },
                {
                  color: textColorStyle,
                  backgroundColor: isDark
                    ? appColors.darkBackground
                    : appColors.white,
                  borderColor: isDark ? '#333' : '#DDD',
                },
              ]}
              placeholder="Contraseña (mínimo 6 caracteres)"
              placeholderTextColor="#888"
              value={formData.password}
              onChangeText={value => handleChange('password', value)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', right: 15, top: 15 }}
            >
              {showPassword ? (
                <EyesShow color={textColorStyle} />
              ) : (
                <EyesHide color={textColorStyle} />
              )}
            </TouchableOpacity>
          </View>
          <PasswordValidator password={formData.password} />
          {errors.password ? (
            <Text
              style={{
                color: '#FF6B6B',
                fontSize: 12,
                marginTop: -15,
                marginBottom: 15,
              }}
            >
              {errors.password}
            </Text>
          ) : null}

          {/* Campo de Confirmar Contraseña */}
          <View style={{ position: 'relative' }}>
            <TextInput
              style={[
                styles.input,
                errors.confirmPassword && {
                  borderColor: '#FF6B6B',
                  borderWidth: 2,
                },
                {
                  color: textColorStyle,
                  backgroundColor: isDark
                    ? appColors.darkBackground
                    : appColors.white,
                  borderColor: isDark ? '#333' : '#DDD',
                },
              ]}
              placeholder="Confirmar contraseña"
              placeholderTextColor="#888"
              value={formData.confirmPassword}
              onChangeText={value => handleChange('confirmPassword', value)}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
            />
            <View style={{ position: 'absolute', right: 15, top: 15, flexDirection: 'row', alignItems: 'center' }}>
              {formData.password === formData.confirmPassword && formData.confirmPassword.length > 0 && (
                <View style={{ marginRight: 10 }}>
                  <InputCheck color={appColors.success || '#4CAF50'} size={20} />
                </View>
              )}
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? (
                  <EyesShow color={textColorStyle} />
                ) : (
                  <EyesHide color={textColorStyle} />
                )}
              </TouchableOpacity>
            </View>
          </View>
          {errors.confirmPassword ? (
            <Text
              style={{
                color: '#FF6B6B',
                fontSize: 12,
                marginTop: -15,
                marginBottom: 15,
              }}
            >
              {errors.confirmPassword}
            </Text>
          ) : null}

          {/* Botón de Registro */}
          <TouchableOpacity
            style={[styles.button, isLoading && { backgroundColor: '#ccc' }]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Crear cuenta</Text>
            )}
          </TouchableOpacity>

          {/* Link para iniciar sesión */}
          <View
            style={[
              external.fd_row,
              external.ai_center,
              external.js_center,
              external.mt_20,
            ]}
          >
            <Text style={[styles.linkText, { marginTop: 0 }]}>
              ¿Ya tienes cuenta?{' '}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login' as never)}
            >
              <Text
                style={[
                  styles.linkText,
                  {
                    color: appColors.primary,
                    fontWeight: 'bold',
                    marginTop: 0,
                  },
                ]}
              >
                Iniciar sesión
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
