// src/services/authService.ts

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getUserType } from '../utils/validation'
import { tfacturaApiService } from './api'
import { identifyDevice } from 'vexo-analytics'

// ==================== INTERFACES ====================

interface LoginResponse {
  message: {
    token: string
    type_document?: string
    name?: string
    mobile?: string
    phone?: string
    street?: string
    email?: string
    tax_id?: string
    error?: string
  }
}

interface CreateAccountResponse {
  message: {
    token?: string
    type_document?: string
    name?: string
    mobile?: string
    phone?: string
    street?: string
    email?: string
    tax_id?: string
    error?: string
  }
  _server_messages?: string
}

interface GetMeResponse {
  message: {
    modified_by: string
    name: string // User ID / DNI
    parent: string | null
    creation: string
    dni: string
    modified: string
    email: string
    idx: number
    parenttype: string | null
    doctype: string
    owner: string
    docstatus: number
    password?: string
    cliente: string // Full name
    parentfield: string | null
  }
}

export interface AuthResult {
  success: boolean
  message: string
  token?: string
  userData?: any
  needsValidation?: boolean // Para caso de email no validado
}

// ==================== FUNCIONES DE AUTENTICACIÓN ====================

/**
 * Crear nueva cuenta de usuario
 * @param user - Número de cédula
 * @param passwd - Contraseña
 * @returns Resultado de la creación de cuenta
 */
export const createAccount = async (
  user: string,
  passwd: string,
): Promise<AuthResult> => {
  try {
    console.log('👤 Creating account for user:', user)

    const axiosInstance = tfacturaApiService.axiosInstance
    const tipo = getUserType(user)
    const response = await axiosInstance.post<CreateAccountResponse>(
      '/tfactura_api.cuenta_usuario.create_account',
      { user, passwd, tipo },
      {
        timeout: 10000,
        validateStatus: status => status < 500, // Aceptar 404 como respuesta válida
      },
    )

    // CASO 1: Cuenta creada exitosamente (200 con token)
    if (response.status === 200 && response.data.message?.token) {
      const token = response.data.message.token
      const userData = {
        name: response.data.message.name,
        email: response.data.message.email,
        tax_id: response.data.message.tax_id,
        phone: response.data.message.phone,
        mobile: response.data.message.mobile,
        street: response.data.message.street,
      }

      // Guardar token y datos del usuario
      await AsyncStorage.setItem('userToken', token)
      await AsyncStorage.setItem('userInfo', JSON.stringify({ user }))
      await AsyncStorage.setItem('userData', JSON.stringify(userData))

      console.log('✅ Account created successfully:', userData.name)

      if (userData.email) {
        identifyDevice(userData.email)
      } else if (user) {
        identifyDevice(user)
      }

      return {
        success: true,
        message: `¡Bienvenido ${userData.name}!`,
        token,
        userData,
      }
    }

    // CASO 2: Usuario necesita validar email (200 sin token)
    if (response.status === 200 && response.data._server_messages) {
      console.log('⚠️ User needs email validation')

      return {
        success: false,
        message: 'Por favor valida tu email para crear la cuenta',
        needsValidation: true,
      }
    }

    // CASO 3: Cuenta ya existe (404)
    if (response.status === 404 || response.data.message?.error) {
      const errorMsg = response.data.message?.error || 'Cuenta ya existe'
      console.log('⚠️ Account already exists')

      return {
        success: false,
        message: errorMsg,
      }
    }

    // Caso inesperado
    return {
      success: false,
      message: 'Error al crear la cuenta. Intenta nuevamente.',
    }
  } catch (error: any) {
    console.error('❌ Error creating account:', error)

    const errorMessage =
      error.response?.data?.message?.error ||
      error.response?.data?.message ||
      error.message ||
      'Error al crear la cuenta'

    return {
      success: false,
      message: errorMessage,
    }
  }
}

/**
 * Iniciar sesión de usuario
 * @param user - Número de cédula
 * @param passwd - Contraseña
 * @returns Token JWT en caso de éxito
 */
export const loginUser = async (
  user: string,
  passwd: string,
): Promise<string> => {
  try {
    console.log('🔐 Logging in user:', user)

    const axiosInstance = tfacturaApiService.axiosInstance
    const tipo = getUserType(user)
    const response = await axiosInstance.post<LoginResponse>(
      '/tfactura_api.cuenta_usuario.login_account',
      { user, passwd, tipo },
    )

    const token = response.data.message?.token
    if (!token) {
      throw new Error('Token de autenticación no recibido')
    }

    // Guardar token y datos básicos
    await AsyncStorage.setItem('userToken', token)
    await AsyncStorage.setItem('userInfo', JSON.stringify({ user }))

    console.log('✅ Login successful, token stored')
    
    identifyDevice(user)
    
    return token
  } catch (error: any) {
    console.error('❌ Error in loginUser:', error)

    let finalErrorMessage = 'Error de conexión o del servidor.'

    const messageContainer = error.message

    if (typeof messageContainer === 'object' && messageContainer !== null) {
      finalErrorMessage =
        messageContainer.error ||
        messageContainer.message ||
        'Error de red desconocido.'
    } else if (typeof messageContainer === 'string') {
      finalErrorMessage = messageContainer
    }

    throw new Error(finalErrorMessage)
  }
}

/**
 * Obtener datos del usuario autenticado
 * @returns Datos del usuario o null si no hay token
 */
export const getMe = async (): Promise<GetMeResponse['message'] | null> => {
  const token = await AsyncStorage.getItem('userToken')
  if (!token) {
    console.log('No token found for getMe')
    return null
  }

  try {
    const axiosInstance = tfacturaApiService.axiosInstance
    const response = await axiosInstance.get<GetMeResponse>(
      '/tfactura_api.cuenta_usuario.get_me',
      {
        headers: { tk: token },
      },
    )

    console.log('✅ User data fetched (getMe):', response.data.message.cliente)

    // Guardar datos del usuario
    await AsyncStorage.setItem(
      'userData',
      JSON.stringify({
        name: response.data.message.name,
        email: response.data.message.email,
        cliente: response.data.message.cliente,
        dni: response.data.message.dni,
      }),
    )

    if (response.data.message.email) {
      identifyDevice(response.data.message.email)
    }

    return response.data.message
  } catch (error: any) {
    console.error('❌ Error in getMe:', error.response?.data || error.message)

    // Token inválido o expirado
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.warn('Invalid/expired token. Clearing session...')
      await logoutUser()
    }

    const apiErrorMessage =
      error.response?.data?._server_messages ||
      error.response?.data?.message ||
      error.response?.data?.exception

    throw new Error(
      apiErrorMessage
        ? String(apiErrorMessage)
        : 'Error al obtener datos del usuario',
    )
  }
}

/**
 * Cerrar sesión del usuario
 */
export const logoutUser = async () => {
  try {
    await AsyncStorage.multiRemove(['userToken', 'userInfo', 'userData'])
    console.log('✅ User logged out, session cleared')
  } catch (error) {
    console.error('❌ Error during logout:', error)
  }
}

/**
 * Verificar si el usuario está autenticado
 * @returns true si hay un token válido
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem('userToken')
    return !!token
  } catch {
    return false
  }
}

/**
 * Obtener el token almacenado
 * @returns Token JWT o null
 */
export const getStoredToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('userToken')
  } catch {
    return null
  }
}
