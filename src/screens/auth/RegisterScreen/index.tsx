// src/screens/auth/RegisterScreen/index.tsx
import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackActions, useNavigation } from '@react-navigation/native'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { createAccount } from '@src/services/authService'
import { BackLeft, EyesHide, EyesShow } from '@src/utils/icon'
import { styles } from '../LoginScreen/styles'
import { useValues } from '@App'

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
  const { setIsAuthenticated } = useValues();

  // Validar cédula ecuatoriana
  const validateCedula = (cedula: string): boolean => {
    if (cedula.length !== 10) return false
    
    const digits = cedula.split('').map(Number)
    const provinceCode = parseInt(cedula.substring(0, 2))
    
    if (provinceCode < 1 || provinceCode > 24) return false
    
    const lastDigit = digits[9]
    let sum = 0
    
    for (let i = 0; i < 9; i++) {
      let value = digits[i]
      if (i % 2 === 0) {
        value *= 2
        if (value > 9) value -= 9
      }
      sum += value
    }
    
    const calculatedCheck = sum % 10 === 0 ? 0 : 10 - (sum % 10)
    return calculatedCheck === lastDigit
  }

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
      newErrors.cedula = 'La cédula es requerida'
    } else if (!validateCedula(formData.cedula)) {
      newErrors.cedula = 'Cédula inválida'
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
    return !newErrors.cedula && !newErrors.password && !newErrors.confirmPassword
  }

  const handleRegister = async () => {
    if (!validateForm()) return

    setIsLoading(true)

    try {
      const result = await createAccount(formData.cedula, formData.password)

      if (result.success) {
        Alert.alert(
          '✅ ¡Registro exitoso!',
          result.message,
          [
            {
              text: 'Continuar',
              onPress: () => {
                setIsAuthenticated(true);
              }
            },
          ]
        )
      } else if (result.needsValidation) {
        Alert.alert(
          '📧 Validación requerida',
          result.message,
          [
            {
              text: 'Entendido',
              onPress: () => navigation.goBack(),
            },
          ]
        )
      } else {
        const normalizedMessage = result.message
          .toLowerCase()
          .normalize("NFD") // Separa los acentos de las letras (á -> a´)
          .replace(/[\u0300-\u036f]/g, "") // Elimina los acentos
          .trim();

        if (normalizedMessage.includes('cuenta ya existe') || normalizedMessage.includes('user already exists')) {
          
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
            ]
          );

        } else {
          // Si es cualquier otro error, muestra el mensaje genérico
          Alert.alert('❌ Error', result.message);
        }
      }
    } catch (error: any) {
      console.error('Error en registro:', error)
        Alert.alert(
          '❌ Error al crear cuenta',
          error.message || 'Ocurrió un error inesperado. Inténtalo de nuevo.'
        );
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: appColors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[external.ph_20, external.pt_20]}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[external.mb_20]}
          >
            <BackLeft />
          </TouchableOpacity>

          <Text style={[styles.title, { marginBottom: 8 }]}>
            Crear cuenta
          </Text>
          <Text style={[styles.linkText, { marginBottom: 32, marginTop: 0 }]}>
            Completa los datos para registrarte
          </Text>

          {/* Campo de Cédula */}
          <TextInput
            style={[styles.input, errors.cedula && { borderColor: '#FF6B6B', borderWidth: 2 }]}
            placeholder="Número de cédula"
            placeholderTextColor={appColors.subtext}
            value={formData.cedula}
            onChangeText={(value) => handleChange('cedula', value)}
            keyboardType="numeric"
            maxLength={10}
            autoCapitalize="none"
          />
          {errors.cedula ? (
            <Text style={{ color: '#FF6B6B', fontSize: 12, marginTop: -15, marginBottom: 15 }}>
              {errors.cedula}
            </Text>
          ) : null}

          {/* Campo de Contraseña */}
          <View style={{ position: 'relative' }}>
            <TextInput
              style={[styles.input, errors.password && { borderColor: '#FF6B6B', borderWidth: 2 }]}
              placeholder="Contraseña (mínimo 6 caracteres)"
              placeholderTextColor={appColors.subtext}
              value={formData.password}
              onChangeText={(value) => handleChange('password', value)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', right: 15, top: 15 }}
            >
              {showPassword ? (
                <EyesShow />
              ) : (
                <EyesHide color={appColors.primary} />
              )}
            </TouchableOpacity>
          </View>
          {errors.password ? (
            <Text style={{ color: '#FF6B6B', fontSize: 12, marginTop: -15, marginBottom: 15 }}>
              {errors.password}
            </Text>
          ) : null}

          {/* Campo de Confirmar Contraseña */}
          <View style={{ position: 'relative' }}>
            <TextInput
              style={[styles.input, errors.confirmPassword && { borderColor: '#FF6B6B', borderWidth: 2 }]}
              placeholder="Confirmar contraseña"
              placeholderTextColor={appColors.subtext}
              value={formData.confirmPassword}
              onChangeText={(value) => handleChange('confirmPassword', value)}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              style={{ position: 'absolute', right: 15, top: 15 }}
            >
              {showConfirmPassword ? (
                <EyesShow />
              ) : (
                <EyesHide color={appColors.primary} />
              )}
            </TouchableOpacity>
          </View>
          {errors.confirmPassword ? (
            <Text style={{ color: '#FF6B6B', fontSize: 12, marginTop: -15, marginBottom: 15 }}>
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
          <View style={[external.fd_row, external.ai_center, external.jc_center, external.mt_20]}>
            <Text style={[styles.linkText, { marginTop: 0 }]}>
              ¿Ya tienes cuenta?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
              <Text style={[styles.linkText, { color: appColors.primary, fontWeight: 'bold', marginTop: 0 }]}>
                Iniciar sesión
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}