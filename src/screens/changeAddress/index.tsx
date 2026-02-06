import AsyncStorage from '@react-native-async-storage/async-storage'
import { useIsFocused } from '@react-navigation/native'
import {
  CheckBox,
  CommonModal,
  HeaderContainer,
  IconBackground,
  NavigationButton,
  RadioButton,
  SolidLine,
  TextInputs,
} from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { useTfacturaApi } from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import { Cross, Edit } from '@src/utils/icon'
import { validateEmail } from '@src/utils/validation'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { AddressForm } from '../profileScreen/component/addressScreen/AddressForm'
import { styles } from './style.css'

interface ChangeAddressScreenProps {
  navigation: {
    navigate: (screen: string) => void
    goBack: () => void
  }
}

export function ChangeAddressScreen({ navigation, route }: any) {
  const { updateAddress } = useTfacturaApi()
  const [selectedItem, setSelectedItem] = useState<number | null>(null)
  const [isModalVisible, setModalVisible] = useState<boolean>(false)
  const [savedAddresses, setSavedAddresses] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [newAddress, setNewAddress] = useState({
    id: 0,
    title: '',
    phoneNumber: '',
    address: '',
    city: '',
    zipCode: '',
    email: '',
    isDefault: false,
  })
  const isFocused = useIsFocused()

  useEffect(() => {
    if (isFocused) {
      loadAddresses()
    }
  }, [isFocused])

  // Handle return from Map Screen
  useEffect(() => {
    if (isFocused && route.params?.selectedLocation) {
      console.log(
        '📍 Received location from map (Checkout):',
        route.params.selectedLocation,
      )
      setNewAddress(prev => ({
        ...prev,
        address: route.params.selectedLocation.address,
        city: route.params.selectedLocation.city || prev.city || '',
        zipCode: route.params.selectedLocation.zipCode || prev.zipCode || '',
      }))
      setModalVisible(true) // Re-open modal

      // Clear params
      navigation.setParams({ selectedLocation: undefined })
    }
  }, [isFocused, route.params])

  const loadAddresses = async () => {
    try {
      const storedAddresses = await AsyncStorage.getItem('@toners_addresses')
      const selectedAddressJson = await AsyncStorage.getItem(
        '@toners_selected_address',
      )

      if (storedAddresses) {
        const parsedAddresses = JSON.parse(storedAddresses)
        // Sanitization: Ensure isDefault is boolean
        const sanitizedAddresses = parsedAddresses.map((addr: any) => ({
          ...addr,
          isDefault: !!addr.isDefault,
        }))
        setSavedAddresses(sanitizedAddresses)

        if (selectedAddressJson) {
          const selectedAddress = JSON.parse(selectedAddressJson)
          const index = sanitizedAddresses.findIndex(
            (addr: any) => addr.id === selectedAddress.id,
          )
          if (index !== -1) {
            setSelectedItem(index)
          } else {
            // Selected address not found in list? Try to find default
            const defaultIndex = sanitizedAddresses.findIndex(
              (addr: any) => addr.isDefault,
            )
            if (defaultIndex !== -1) {
              setSelectedItem(defaultIndex)
              // Optional: Sync back to storage?
              // await AsyncStorage.setItem('@toners_selected_address', JSON.stringify(sanitizedAddresses[defaultIndex]));
            }
          }
        } else {
          // No selection stored? Try to find default
          const defaultIndex = sanitizedAddresses.findIndex(
            (addr: any) => addr.isDefault,
          )
          if (defaultIndex !== -1) {
            setSelectedItem(defaultIndex)
          }
        }
      }
    } catch (error) {
      console.error('Error loading addresses:', error)
    }
  }

  const saveAddress = async () => {
    if (
      !newAddress.title ||
      !newAddress.address ||
      !newAddress.phoneNumber ||
      !newAddress.email
    ) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios')
      return
    }

    // Validate City
    if (!/^[a-zA-Z\s]+$/.test(newAddress.city) || newAddress.city.length > 20) {
      Alert.alert(
        'Error',
        'La ciudad debe contener solo letras y máximo 20 caracteres',
      )
      return
    }

    // Validate Zip
    if (!/^\d{6}$/.test(newAddress.zipCode)) {
      Alert.alert('Error', 'El código postal debe tener exactamente 6 números')
      return
    }

    // Validate Phone (exactly 10 digits)
    if (!/^\d{10}$/.test(newAddress.phoneNumber)) {
      Alert.alert('Error', 'El teléfono debe tener exactamente 10 números')
      return
    }

    // Validate Email
    const emailError = validateEmail(newAddress.email)
    if (emailError) {
      Alert.alert('Error', 'El correo electrónico no es válido')
      return
    }

    setLoading(true)
    try {
      // 1. Call API
      await updateAddress({
        city: newAddress.city || 'EC-L-LOJA',
        phone: newAddress.phoneNumber,
        address_1: newAddress.address,
        email: newAddress.email,
        postcode: newAddress.zipCode || '110108',
      })

      // 2. Update Local Storage
      let updatedAddresses
      // Determine ID: use existing or generate new
      const addressId =
        newAddress.id && newAddress.id !== 0 ? newAddress.id : Date.now()

      if (newAddress.id && newAddress.id !== 0) {
        // Edit existing
        updatedAddresses = savedAddresses.map(addr => {
          if (addr.id === addressId) {
            return {
              ...addr,
              title: newAddress.title,
              phoneNumber: newAddress.phoneNumber,
              address: newAddress.address,
              city: newAddress.city,
              zipCode: newAddress.zipCode,
              email: newAddress.email,
              isDefault: newAddress.isDefault,
            }
          } else {
            return newAddress.isDefault ? { ...addr, isDefault: false } : addr
          }
        })
      } else {
        // Add new
        const addressToAdd = {
          id: addressId,
          title: newAddress.title,
          phoneNumber: newAddress.phoneNumber,
          address: newAddress.address,
          city: newAddress.city,
          zipCode: newAddress.zipCode,
          email: newAddress.email,
          mo: 'Móvil',
          isDefault: newAddress.isDefault,
        }

        if (newAddress.isDefault) {
          const resetAddresses = savedAddresses.map(addr => ({
            ...addr,
            isDefault: false,
          }))
          updatedAddresses = [...resetAddresses, addressToAdd]
        } else {
          updatedAddresses = [...savedAddresses, addressToAdd]
        }
      }

      await AsyncStorage.setItem(
        '@toners_addresses',
        JSON.stringify(updatedAddresses),
      )
      setSavedAddresses(updatedAddresses)

      // If set as default, also make it the currently selected address for checkout
      if (newAddress.isDefault) {
        const newDefault = updatedAddresses.find(a => a.id === addressId)
        if (newDefault) {
          await AsyncStorage.setItem(
            '@toners_selected_address',
            JSON.stringify(newDefault),
          )
        }
      }

      setModalVisible(false)
      setNewAddress({
        id: 0,
        title: '',
        phoneNumber: '',
        address: '',
        city: '',
        zipCode: '',
        email: '',
        isDefault: false,
      })
      Alert.alert('Éxito', 'Dirección guardada y actualizada')
    } catch (error) {
      Alert.alert(
        'Error',
        'No se pudo guardar la dirección en el servidor, pero se guardó localmente.',
      )
    } finally {
      setLoading(false)
    }
  }

  const closeModal = (): void => {
    setModalVisible(false)
  }

  const openEditModal = (item: any = null) => {
    if (item) {
      setNewAddress({
        id: item.id,
        title: item.title,
        phoneNumber: item.phoneNumber,
        address: item.address,
        city: item.city || '',
        zipCode: item.zipCode || '',
        email: item.email || '',
        isDefault: item.isDefault || false,
      })
    } else {
      setNewAddress({
        id: 0,
        title: '',
        phoneNumber: '',
        address: '',
        city: '',
        zipCode: '',
        email: '',
        isDefault: false,
      })
    }
    setModalVisible(true)
  }

  const paymentData = (index: number): void => {
    setSelectedItem(index === selectedItem ? null : index)
  }

  const handleSelect = async () => {
    if (selectedItem !== null) {
      // Guardar la dirección seleccionada como "activa" para el checkout
      try {
        await AsyncStorage.setItem(
          '@toners_selected_address',
          JSON.stringify(savedAddresses[selectedItem]),
        )
        navigation.goBack()
      } catch (error) {
        console.error(error)
        navigation.goBack()
      }
    } else {
      navigation.goBack()
    }
  }

  const {
    bgFullStyle,
    textColorStyle,
    linearColorStyle,
    isDark,
    t,
    viewRTLStyle,
    textRTLStyle,
  } = useValues()

  const colors: [string, string] = isDark
    ? ['#3D3F45', '#45474B']
    : [appColors.screenBg, appColors.screenBg]

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <View style={[external.mh_20]}>
        <HeaderContainer
          value={t('transData.changeAddress')}
          onPress={() => navigation.goBack()}
        />
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {savedAddresses.length > 0 ? (
          savedAddresses.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => paymentData(index)}
              style={{ elevation: 1 }}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={colors}
                style={[
                  styles.container,
                  { shadowColor: '#000', borderRadius: 6 },
                ]}
              >
                <LinearGradient
                  start={{ x: 0.0, y: 0.0 }}
                  end={{ x: 0.0, y: 1.0 }}
                  colors={linearColorStyle}
                  style={[styles.menuItemContent, { shadowColor: '#000' }]}
                >
                  <View
                    style={[
                      external.fd_row,
                      external.ai_center,
                      external.js_space, // Space between title and edit icon
                      external.fg_1, // Grow to fill space
                      { flexDirection: viewRTLStyle },
                    ]}
                  >
                    <View
                      style={[external.fd_row, external.ai_center, { flex: 1 }]}
                    >
                      <RadioButton
                        onPress={() => {
                          paymentData(index)
                        }}
                        checked={index === selectedItem}
                      />
                      <Text
                        style={[
                          commonStyles.titleText19,
                          external.ph_10,
                          { color: textColorStyle, flexShrink: 1 },
                        ]}
                        numberOfLines={1}
                      >
                        {t(item.title)}
                      </Text>
                      {item.isDefault && (
                        <View
                          style={{
                            backgroundColor: '#4D66FF', // Explicit color
                            paddingHorizontal: 6,
                            paddingVertical: 2,
                            borderRadius: 4,
                            marginLeft: 8,
                            flexShrink: 0, // Badge shouldn't shrink
                          }}
                        >
                          <Text
                            style={{
                              color: 'white',
                              fontSize: 10,
                              fontWeight: 'bold',
                            }}
                          >
                            Predeterminada
                          </Text>
                        </View>
                      )}
                    </View>

                    <IconBackground
                      value={<Edit />}
                      borderradius={windowHeight(4)}
                      onPress={() => openEditModal(item)}
                    />
                  </View>
                  <View style={[external.ph_10]}>
                    <Text
                      style={[
                        commonStyles.subtitleText,
                        { textAlign: textRTLStyle },
                        external.ph_20,
                        {
                          color:
                            index === selectedItem ? textColorStyle : '#9BA6B8',
                          paddingVertical: windowHeight(2),
                          fontSize: fontSizes.FONT16,
                        },
                      ]}
                    >
                      {item.address} {item.city ? `, ${item.city}` : ''}{' '}
                      {item.zipCode ? ` ${item.zipCode}` : ''}
                    </Text>
                    <View
                      style={[
                        external.fd_row,
                        external.ai_center,
                        external.ph_20,
                        { flexDirection: viewRTLStyle },
                      ]}
                    >
                      <Text
                        style={[
                          commonStyles.subtitleText,
                          { color: textColorStyle },
                        ]}
                      >
                        {item.mo} :
                      </Text>
                      <Text style={[commonStyles.subtitleText]}>
                        {item.phoneNumber}
                      </Text>
                    </View>
                    {item.email ? (
                      <View
                        style={[
                          external.fd_row,
                          external.ai_center,
                          external.ph_20,
                          { flexDirection: viewRTLStyle },
                        ]}
                      >
                        <Text
                          style={[
                            commonStyles.subtitleText,
                            { color: textColorStyle },
                          ]}
                        >
                          Email :
                        </Text>
                        <Text style={[commonStyles.subtitleText]}>
                          {item.email}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </LinearGradient>
              </LinearGradient>
            </TouchableOpacity>
          ))
        ) : (
          <View style={[{ padding: 20 }, external.ai_center]}>
            <Text
              style={[commonStyles.subtitleText, { color: textColorStyle }]}
            >
              No tienes direcciones guardadas.
            </Text>
          </View>
        )}

        <TouchableOpacity onPress={() => openEditModal()}>
          <Text style={[styles.textContainer, { textAlign: textRTLStyle }]}>
            + Añadir nueva dirección
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View
        style={[external.fx_1, external.js_end, external.Pb_30, external.ph_20]}
      >
        {route.params?.isSelectionMode && (
          <View style={{ marginBottom: 20 }}>
            <NavigationButton
              backgroundColor={'#4D66FF'}
              color={appColors.screenBg}
              title={'Seleccionar'}
              onPress={handleSelect}
            />
          </View>
        )}
        <CommonModal
          isVisible={isModalVisible}
          closeModal={closeModal}
          value={
            <AddressForm
              newAddress={newAddress}
              setNewAddress={setNewAddress}
              setEditModal={setModalVisible}
              navigation={navigation}
              checkedData={newAddress.isDefault}
              valData={() =>
                setNewAddress({
                  ...newAddress,
                  isDefault: !newAddress.isDefault,
                })
              }
              loading={loading}
              saveAddress={saveAddress}
            />
          }
        />
      </View>
    </View>
  )
}
