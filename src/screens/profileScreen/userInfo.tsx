import {
  CommonModal,
  HeaderContainer,
  NavigationButton,
  SolidLine,
  TextInputs,
} from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight } from '@src/themes/appConstant'
import { Cross } from '@src/utils/icon'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import styles from './style.css'

interface UserInfoScreenProps {
  navigation: {
    goBack: () => void
  }
}

export function UserInfoScreen({ navigation }: UserInfoScreenProps) {
  const { textColorStyle, linearColorStyle, bgFullStyle, isDark } = useValues()

  const [loading, setLoading] = useState(true)
  const [userInfo, setUserInfo] = useState<any>(null)

  const [modalVisible, setModalVisible] = useState(false)
  const [editData, setEditData] = useState<any>({
    name: '',
    type_document: '',
    tax_id: '',
    email: '',
    phone: '',
    mobile: '',
    street: '',
  })
  const [updating, setUpdating] = useState(false)

  const colors: any = isDark
    ? ['#43454A', '#24262C']
    : [appColors.screenBg, appColors.screenBg]

  useEffect(() => {
    loadUserInfo()
  }, [loadUserInfo])

  const loadUserInfo = async () => {
    try {
      setLoading(true)
      const data = await tfacturaApiService.getMe()
      setUserInfo(data)
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error cargando información del usuario',
      )
      navigation.goBack()
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    if (userInfo) {
      setEditData({
        name: userInfo.name || '',
        type_document: userInfo.type_document || '',
        tax_id: userInfo.tax_id || '',
        email: userInfo.email || '',
        phone: userInfo.phone || '',
        mobile: userInfo.mobile || '',
        street: userInfo.street || '',
      })
      setModalVisible(true)
    }
  }

  // Helper for email validation (matching logic from AddressForm)
  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      )
  }

  const handleSave = async () => {
    // 1. Validate fields (no empty or whitespace only)
    if (
      !editData.name.trim() ||
      !editData.email.trim() ||
      !editData.phone.trim() ||
      !editData.mobile.trim() ||
      !editData.street.trim()
    ) {
      Alert.alert(
        'Error',
        'Por favor completa todos los campos requeridos y asegúrate de no dejar espacios vacíos.',
      )
      return
    }

    if (!validateEmail(editData.email)) {
      Alert.alert('Error', 'El correo electrónico no es válido')
      return
    }

    // Validate Phone (exactly 10 digits)
    if (!/^\d{10}$/.test(editData.phone)) {
      Alert.alert('Error', 'El teléfono debe tener exactamente 10 números')
      return
    }

    // Validate Mobile (exactly 10 digits)
    if (!/^\d{10}$/.test(editData.mobile)) {
      Alert.alert('Error', 'El celular debe tener exactamente 10 números')
      return
    }

    try {
      setUpdating(true)
      await tfacturaApiService.updateMe(editData)
      Alert.alert('Éxito', 'Información actualizada correctamente')
      setModalVisible(false)
      loadUserInfo() // Refresh data
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error actualizando información')
    } finally {
      setUpdating(false)
    }
  }

  const renderInfoRow = (label: string, value: string) => (
    <View>
      <View style={[external.p_15]}>
        <Text style={[commonStyles.subtitleText, { color: '#9BA6B8' }]}>
          {label}
        </Text>
        <Text
          style={[
            commonStyles.titleText19,
            { color: textColorStyle, marginTop: 4 },
          ]}
        >
          {value || 'N/A'}
        </Text>
      </View>
      <SolidLine />
    </View>
  )

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <View style={[external.ph_20]}>
        <HeaderContainer
          value="Información de Usuario"
          onPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={[external.mh_20]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {loading ? (
          <View style={[external.mt_40, external.ai_center]}>
            <ActivityIndicator size="large" color={textColorStyle} />
            <Text
              style={[
                commonStyles.subtitleText,
                { color: textColorStyle, marginTop: 10 },
              ]}
            >
              Cargando información...
            </Text>
          </View>
        ) : userInfo ? (
          <View>
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={[styles.container, { marginTop: 20, borderRadius: 8 }]}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={linearColorStyle}
                style={[
                  styles.menuItemContent,
                  { borderRadius: 8, alignItems: 'flex-start' },
                ]}
              >
                <Text
                  style={[
                    {
                      color: '#3d70c2ff',
                      textAlign: 'center',
                      fontSize: 12,
                      padding: 8,
                    },
                  ]}
                >
                  *Esta información será usada para facturación
                </Text>
                {renderInfoRow('Nombre Completo', userInfo.name)}
                {renderInfoRow('Tipo de Documento', userInfo.type_document)}
                {renderInfoRow('Cédula/RUC', userInfo.tax_id)}
                {renderInfoRow('Email', userInfo.email)}
                {renderInfoRow('Teléfono', userInfo.phone)}
                {renderInfoRow('Celular', userInfo.mobile)}
                {renderInfoRow('Dirección', userInfo.street)}
              </LinearGradient>
            </LinearGradient>

            <View style={[external.mt_20]}>
              <NavigationButton
                title="Editar Información"
                backgroundColor={appColors.primary}
                color={'#fff'}
                onPress={handleEdit}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>

      <CommonModal
        isVisible={modalVisible}
        closeModal={() => setModalVisible(false)}
        value={
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%', maxHeight: windowHeight(600) }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
          >
            <View
              style={[
                external.fd_row,
                external.ai_center,
                external.js_space,
                external.mb_20,
              ]}
            >
              <Text style={[commonStyles.hederH2, { color: textColorStyle }]}>
                Editar Información
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Cross />
              </TouchableOpacity>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 50 }}
              keyboardShouldPersistTaps="handled"
            >
              <TextInputs
                title="Nombre Completo"
                value={editData.name}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, name: t })
                }
                placeHolder="Nombre Completo"
              />
              <TextInputs
                title="Email"
                value={editData.email}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, email: t })
                }
                placeHolder="correo@ejemplo.com"
                keyboardType="email-address"
              />
              <TextInputs
                title="Teléfono"
                value={editData.phone}
                onChangeText={(text: string) => {
                  const clean = text.replace(/[^0-9]/g, '')
                  setEditData({ ...editData, phone: clean })
                }}
                placeHolder="0999999999"
                keyboardType="phone-pad"
                maxLength={10}
              />
              <TextInputs
                title="Celular"
                value={editData.mobile}
                onChangeText={(text: string) => {
                  const clean = text.replace(/[^0-9]/g, '')
                  setEditData({ ...editData, mobile: clean })
                }}
                placeHolder="0999999999"
                keyboardType="phone-pad"
                maxLength={10}
              />
              <TextInputs
                title="Dirección"
                value={editData.street}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, street: t })
                }
                placeHolder="Dirección"
              />

              <View
                style={[external.mt_20, external.fd_row, external.js_space]}
              >
                <View style={{ width: '45%' }}>
                  <NavigationButton
                    title="Cancelar"
                    backgroundColor={appColors.screenBg}
                    color={textColorStyle}
                    borderWidth={1}
                    onPress={() => setModalVisible(false)}
                  />
                </View>
                <View style={{ width: '45%' }}>
                  <NavigationButton
                    title={updating ? 'Guardando...' : 'Guardar'}
                    backgroundColor={appColors.primary}
                    color={'#fff'}
                    onPress={handleSave}
                    disabled={updating}
                  />
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        }
      />
    </View>
  )
}
