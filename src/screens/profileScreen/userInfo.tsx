import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  CommonModal,
  HeaderContainer,
  NavigationButton,
  SolidLine,
  TextInputs,
  KeyboardAwareContainer,
  CheckBox,
} from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
import { logoutUser } from '@src/services/authService'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight } from '@src/themes/appConstant'
import { Cross, DownArrow } from '@src/utils/icon'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import styles from './style.css'

interface DropdownInputProps {
  title: string
  value: string
  onSelect: (val: string) => void
  values: string[]
}

function DropdownInput({ title, value, onSelect, values }: DropdownInputProps) {
  const {
    isDark,
    textColorStyle,
    linearColorStyle,
    textRTLStyle,
    viewRTLStyle,
  } = useValues()
  const [isOpen, setIsOpen] = useState(false)

  const colors: any = isDark
    ? ['#808184', '#2E3036']
    : [appColors.screenBg, appColors.screenBg]

  return (
    <View style={[external.mt_10]}>
      <View style={[external.mb_5]}>
        <Text
          style={[
            commonStyles.titleText19,
            { color: textColorStyle, textAlign: textRTLStyle },
          ]}
        >
          {title}
        </Text>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setIsOpen(!isOpen)}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 1.0, y: 1.0 }}
            colors={colors}
            style={{
              width: '100%',
              backgroundColor: 'white',
              marginTop: windowHeight(6),
              borderRadius: windowHeight(5),
              ...external.fd_row,
              ...external.ai_center,
              ...external.js_space,
              shadowColor: '#EDF0FF',
              elevation: 1,
              borderWidth: windowHeight(1.5),
              borderColor: isOpen ? appColors.primary : '#EDF0FF',
              height: windowHeight(40), // Standard height
            }}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={{
                borderRadius: 6,
                alignItems: 'center',
                flexDirection: viewRTLStyle,
                width: '100%',
                paddingHorizontal: windowHeight(10),
                height: '100%',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={{
                  color: textColorStyle,
                  flex: 1,
                  textAlign: textRTLStyle,
                }}
              >
                {value || 'Seleccione'}
              </Text>
              <View
                style={{
                  transform: [{ rotate: isOpen ? '180deg' : '0deg' }],
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 20,
                  height: 0,
                }}
              >
                <DownArrow color={textColorStyle} />
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
        {isOpen && (
          <View
            style={{
              backgroundColor: isDark ? '#2E3036' : '#fff',
              borderRadius: 5,
              marginTop: 5,
              borderWidth: 1,
              borderColor: '#EDF0FF',
              elevation: 3,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              zIndex: 1000,
            }}
          >
            {values.map((item: string, index) => (
              <TouchableOpacity
                key={item}
                style={{
                  padding: 15,
                  borderBottomWidth: index === values.length - 1 ? 0 : 1,
                  borderBottomColor: isDark ? '#43454A' : '#f0f0f0',
                }}
                onPress={() => {
                  onSelect(item)
                  setIsOpen(false)
                }}
              >
                <Text style={{ color: textColorStyle }}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </View>
  )
}

interface UserInfoScreenProps {
  navigation: {
    goBack: () => void
  }
}

const formatEcuadorPhone = (text: string) => {
  if (!text) return '';
  const clean = text.replace(/[^0-9]/g, '');
  if (clean.length > 6) {
    return `(${clean.slice(0, 3)}) ${clean.slice(3, 6)}-${clean.slice(6, 10)}`;
  } else if (clean.length > 3) {
    return `(${clean.slice(0, 3)}) ${clean.slice(3)}`;
  } else if (clean.length > 0) {
    return `(${clean}`;
  }
  return clean;
}

export function UserInfoScreen({ navigation }: UserInfoScreenProps) {
  const { textColorStyle, linearColorStyle, bgFullStyle, isDark } = useValues()

  const [loading, setLoading] = useState(true)
  const [userInfo, setUserInfo] = useState<any>(null)

  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const [deleteReason, setDeleteReason] = useState('No la uso / No me sirve')
  const [deleting, setDeleting] = useState(false)

  const DELETE_REASONS = [
    'No la uso / No me sirve',
    'La app no resuelve una necesidad real o dejó de ser útil.',
    'Problemas de rendimiento / La app se cierra sola (crashes)',
    'La app no es intuitiva o difícil de usar',
    'La app se siente abandonada, no se actualiza o el contenido nunca cambia.',
    'Ya no necesito la cuenta / Quiero borrar mis datos',
  ]

  const [modalVisible, setModalVisible] = useState(false)
  const [editData, setEditData] = useState<any>({
    name: '',
    type_document: '',
    tax_id: '',
    email: '',
    phone: '',
    mobile: '',
    street: '',
    ciudad: '',
    codigo_postal: '',
    referencia: '',
  })
  const [updating, setUpdating] = useState(false)
  const [useAsShipping, setUseAsShipping] = useState(false)

  const colors: any = isDark
    ? ['#43454A', '#24262C']
    : [appColors.screenBg, appColors.screenBg]

  const loadUserInfo = async () => {
    try {
      setLoading(true)
      const data = await tfacturaApiService.getMe()
      setUserInfo(data)
      const useBilling = await AsyncStorage.getItem('useBillingAsShipping')
      setUseAsShipping(useBilling === 'true')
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

  useEffect(() => {
    loadUserInfo()
  }, [])

  const handleEdit = () => {
    if (userInfo) {
      setEditData({
        name: userInfo.name || '',
        type_document: userInfo.type_document?.includes('dula') ? 'Cedula' : (userInfo.type_document || ''),
        tax_id: userInfo.tax_id || '',
        email: userInfo.email || '',
        phone: formatEcuadorPhone(userInfo.phone || ''),
        mobile: userInfo.mobile || '',
        street: userInfo.street || '',
        ciudad: userInfo.ciudad || '',
        codigo_postal: userInfo.codigo_postal || '',
        referencia: userInfo.referencia || '',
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

  const handleDeleteAccount = async () => {
    Alert.alert(
      '¿Estás seguro?',
      'Esta acción es irreversible y tu cuenta será eliminada permanentemente. ¿Deseas continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar cuenta', 
          style: 'destructive',
          onPress: async () => {
             try {
                setDeleting(true)
                await tfacturaApiService.deleteAccount(deleteReason)
                Alert.alert('Éxito', 'Tu cuenta ha sido eliminada correctamente.')
                setDeleteModalVisible(false)
                await logoutUser()
             } catch (error: any) {
                Alert.alert('Error', error.message || 'No se pudo eliminar la cuenta. Intente de nuevo.')
             } finally {
                setDeleting(false)
             }
          }
        }
      ]
    )
  }

  const handleSave = async () => {
    // 1. Validate fields (no empty or whitespace only)
    if (
      !editData.name.trim() ||
      !editData.type_document ||
      !editData.tax_id.trim() ||
      !editData.email.trim() ||
      !editData.phone.trim() ||
      !editData.mobile.trim() ||
      !editData.street.trim() ||
      !editData.ciudad.trim() ||
      !editData.codigo_postal.trim() ||
      !editData.referencia.trim()
    ) {
      Alert.alert(
        'Error',
        'Por favor completa todos los campos requeridos y asegúrate de no dejar espacios vacíos.',
      )
      return
    }

    // Validate Tax ID
    if (editData.type_document === 'Cedula') {
      if (!/^\d{10}$/.test(editData.tax_id)) {
        Alert.alert('Error', 'La cédula debe tener exactamente 10 dígitos')
        return
      }
    } else if (editData.type_document === 'RUC') {
      if (!/^\d{13}$/.test(editData.tax_id)) {
        Alert.alert('Error', 'El RUC debe tener exactamente 13 dígitos')
        return
      }
    }

    if (!validateEmail(editData.email)) {
      Alert.alert('Error', 'El correo electrónico no es válido')
      return
    }

    const phoneClean = editData.phone.replace(/[^0-9]/g, '');
    const mobileClean = editData.mobile.replace(/[^0-9]/g, '');

    // Validate Phone (9 or 10 digits for Ecuador)
    if (!/^\d{9,10}$/.test(phoneClean)) {
      Alert.alert('Error', 'El teléfono debe tener 9 o 10 números')
      return
    }

    // Validate Mobile (exactly 10 digits)
    if (!/^\d{10}$/.test(mobileClean)) {
      Alert.alert('Error', 'El celular debe tener exactamente 10 números')
      return
    }

    try {
      setUpdating(true)
      const payload = {
        ...editData,
        phone: phoneClean,
        mobile: mobileClean
      };
      await tfacturaApiService.updateMe(payload)
      await AsyncStorage.setItem('useBillingAsShipping', useAsShipping ? 'true' : 'false')

      if (useAsShipping) {
        // Create/Update shipping address based on this info
        await tfacturaApiService.updateAddress({
          city: editData.ciudad, // Mapeado a ciudad
          phone: mobileClean || phoneClean,
          address_1: editData.street,
          email: editData.email,
          postcode: editData.codigo_postal, // Mapeado a código postal
        })

        const billingAddr = {
          id: 'billing_address',
          title: 'Mi Información de Facturación',
          address: editData.street || '',
          city: editData.ciudad || 'Loja',
          phoneNumber: mobileClean || phoneClean || '',
          email: editData.email || '',
          zipCode: editData.codigo_postal || '110101'
        }
        await AsyncStorage.setItem('@toners_selected_address', JSON.stringify(billingAddr))
      } else {
        const currentAddrStr = await AsyncStorage.getItem('@toners_selected_address')
        if (currentAddrStr) {
          try {
            const currentAddr = JSON.parse(currentAddrStr)
            if (currentAddr && currentAddr.id === 'billing_address') {
              await AsyncStorage.removeItem('@toners_selected_address')
            }
          } catch (e) { }
        }
      }

      Alert.alert('Éxito', 'Información actualizada correctamente')
      setModalVisible(false)
      loadUserInfo() // Refresh data
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error actualizando información')
    } finally {
      setUpdating(false)
    }
  }

  const renderInfoRow = (label: string, value: string, hideLine: boolean = false) => (
    <View style={{ width: '100%' }}>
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
      {!hideLine && <SolidLine />}
    </View>
  )

  const renderInfoRowHalf = (label: string, value: string) => (
    <View style={{ width: '50%' }}>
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
    </View>
  )

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <View style={[external.ph_20]}>
        <HeaderContainer
          value="Información de Facturación"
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
              style={[styles.container, { borderRadius: 8, marginBottom: -15 }]}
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
                {/* <Text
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
                </Text> */}
                {renderInfoRow('Nombre Completo', userInfo.name)}
                <View style={[external.fd_row, { width: '100%' }]}>
                  {renderInfoRowHalf('Tipo Doc.', userInfo.type_document)}
                  {renderInfoRowHalf('Cédula/RUC', userInfo.tax_id)}
                </View>
                <SolidLine />
                {renderInfoRow('Email', userInfo.email)}
                <View style={[external.fd_row, { width: '100%' }]}>
                  {renderInfoRowHalf('Teléfono', userInfo.phone)}
                  {renderInfoRowHalf('Celular', userInfo.mobile)}
                </View>
                <SolidLine />
                {renderInfoRow('Dirección', userInfo.street)}
                <View style={[external.fd_row, { width: '100%' }]}>
                  {renderInfoRowHalf('Ciudad', userInfo.ciudad)}
                  {renderInfoRowHalf('Cód. Postal', userInfo.codigo_postal)}
                </View>
                <SolidLine />
                {renderInfoRow('Referencia', userInfo.referencia, true)}
              </LinearGradient>
            </LinearGradient>

            <View
              style={[
                external.p_10,
                {
                  backgroundColor: useAsShipping ? '#E8F5E9' : '#F5F5F5',
                  borderRadius: 8,
                  marginTop: -10,
                },
              ]}
            >
              <Text
                style={{
                  color: useAsShipping ? '#2E7D32' : '#757575',
                  textAlign: 'center',
                  fontSize: 13,
                  fontWeight: '500',
                }}
              >
                {useAsShipping
                  ? '✅ Esta información se está utilizando como dirección de envío principal.'
                  : 'ℹ️ Esta información no se está utilizando como dirección de envío.'}
              </Text>
            </View>

            <View style={[external.mt_20]}>
              <NavigationButton
                title="Editar Información"
                backgroundColor={appColors.primary}
                color={'#fff'}
                onPress={handleEdit}
              />
            </View>

            <TouchableOpacity 
              style={[external.mt_20, external.mb_20, external.ai_center]} 
              onPress={() => setDeleteModalVisible(true)}
            >
              <Text style={{ color: '#E02020', fontSize: 13, fontWeight: '500' }}>
                Eliminar cuenta
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      <CommonModal
        isVisible={modalVisible}
        value={
          <KeyboardAwareContainer
            behavior={Platform.OS === 'android' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'android' ? 100 : undefined}
          >
            <View
              style={[
                external.fd_row,
                external.ai_center,
                external.js_space,

              ]}
            >
              <Text style={[commonStyles.hederH2, { color: textColorStyle }]}>
                Editar Información de Facturación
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
                title="Nombre Completo*"
                value={editData.name}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, name: t })
                }
                placeHolder="Nombre Completo"
              />
              <View style={[external.fd_row, external.js_space]}>
                <View style={{ width: '48%' }}>
                  <DropdownInput
                    title="Tipo Doc.*"
                    value={editData.type_document}
                    onSelect={(val) =>
                      setEditData({ ...editData, type_document: val, tax_id: '' })
                    }
                    values={['Cedula', 'RUC']}
                  />
                </View>
                <View style={{ width: '48%' }}>
                  <TextInputs
                    title="Identificación*"
                    value={editData.tax_id}
                    onChangeText={(text: string) => {
                      const clean = text.replace(/[^0-9]/g, '')
                      setEditData({ ...editData, tax_id: clean })
                    }}
                    placeHolder={
                      editData.type_document === 'RUC'
                        ? '1799999999001'
                        : '1799999999'
                    }
                    keyboardType="numeric"
                    maxLength={editData.type_document === 'RUC' ? 13 : 10}
                  />
                </View>
              </View>
              <TextInputs
                title="Email*"
                value={editData.email}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, email: t })
                }
                placeHolder="correo@ejemplo.com"
                keyboardType="email-address"
              />
              <View style={[external.fd_row, external.js_space]}>
                <View style={{ width: '48%' }}>
                  <TextInputs
                    title="Teléfono*"
                    value={editData.phone}
                    onChangeText={(text: string) => {
                      setEditData({ ...editData, phone: formatEcuadorPhone(text) })
                    }}
                    placeHolder="(072) 575-847"
                    keyboardType="phone-pad"
                    maxLength={14}
                  />
                </View>
                <View style={{ width: '48%' }}>
                  <TextInputs
                    title="Celular*"
                    value={editData.mobile}
                    onChangeText={(text: string) => {
                      const clean = text.replace(/[^0-9]/g, '')
                      setEditData({ ...editData, mobile: clean })
                    }}
                    placeHolder="0999999999"
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>
              </View>
              <TextInputs
                title="Dirección*"
                value={editData.street}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, street: t })
                }
                placeHolder="Dirección"
              />
              <View style={[external.fd_row, external.js_space]}>
                <View style={{ width: '48%' }}>
                  <TextInputs
                    title="Ciudad*"
                    value={editData.ciudad}
                    onChangeText={(t: string) =>
                      setEditData({ ...editData, ciudad: t })
                    }
                    placeHolder="Quito"
                  />
                </View>
                <View style={{ width: '48%' }}>
                  <TextInputs
                    title="Cód. Postal*"
                    value={editData.codigo_postal}
                    onChangeText={(t: string) =>
                      setEditData({ ...editData, codigo_postal: t })
                    }
                    placeHolder="170101"
                  />
                </View>
              </View>
              <TextInputs
                title="Referencia*"
                value={editData.referencia}
                onChangeText={(t: string) =>
                  setEditData({ ...editData, referencia: t })
                }
                placeHolder="Junto a la farmacia"
              />

              <View style={[external.fd_row, external.ai_center, external.mt_10, external.mb_10]}>
                <CheckBox
                  onPress={() => setUseAsShipping(!useAsShipping)}
                  checked={useAsShipping}
                />
                <Text
                  style={[
                    commonStyles.subtitleText,
                    external.ph_5,
                    { color: textColorStyle, flex: 1 },
                  ]}
                  onPress={() => setUseAsShipping(!useAsShipping)}
                >
                  Utilizar esta información como dirección de envío
                </Text>
              </View>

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
          </KeyboardAwareContainer>
        }
      />

      <CommonModal
        isVisible={deleteModalVisible}
        value={
          <View>
            <View style={[external.fd_row, external.ai_center, external.js_space, external.mb_20]}>
              <Text style={[commonStyles.hederH2, { color: textColorStyle, flex: 1 }]}>
                Eliminar cuenta
              </Text>
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)}>
                <Cross />
              </TouchableOpacity>
            </View>
            <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginBottom: 15 }]}>
              Lamentamos verte ir. Por favor, dinos por qué deseas eliminar tu cuenta:
            </Text>
            
            <View style={{ zIndex: 1000 }}>
              <DropdownInput
                title="Motivo"
                value={deleteReason}
                onSelect={(val) => setDeleteReason(val)}
                values={DELETE_REASONS}
              />
            </View>

            <View style={[external.mt_30, external.fd_row, external.js_space, { zIndex: 1 }]}>
              <View style={{ width: '45%' }}>
                <NavigationButton
                  title="Cancelar"
                  backgroundColor={appColors.screenBg}
                  color={textColorStyle}
                  borderWidth={1}
                  onPress={() => setDeleteModalVisible(false)}
                />
              </View>
              <View style={{ width: '45%' }}>
                <NavigationButton
                  title={deleting ? 'Eliminando...' : 'Eliminar'}
                  backgroundColor="#E02020"
                  color="#fff"
                  onPress={handleDeleteAccount}
                  disabled={deleting}
                />
              </View>
            </View>
          </View>
        }
      />
    </View>
  )
}
