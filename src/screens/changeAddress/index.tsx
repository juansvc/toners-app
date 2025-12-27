import { Pressable, Text, TouchableOpacity, View, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native'
import React, { useState, useEffect } from 'react'
import {
  HeaderContainer,
  RadioButton,
  CommonModal,
  SolidLine,
  TextInputs,
  CheckBox,
  NavigationButton,
} from '@src/commonComponents'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { commonStyles } from '@src/style/commonStyle.css'
import { styles } from './style.css'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import { Cross, Edit } from '@src/utils/icon'
import { useValues } from '@App'
import { LinearGradient } from 'expo-linear-gradient'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useIsFocused } from '@react-navigation/native'
import { useTfacturaApi } from '@src/services/api'
import { IconBackground } from '@src/commonComponents'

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
    isDefault: false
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
      console.log('📍 Received location from map (Checkout):', route.params.selectedLocation)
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
      const selectedAddressJson = await AsyncStorage.getItem('@toners_selected_address')

      if (storedAddresses) {
        const parsedAddresses = JSON.parse(storedAddresses)
        setSavedAddresses(parsedAddresses)

        if (selectedAddressJson) {
          const selectedAddress = JSON.parse(selectedAddressJson)
          const index = parsedAddresses.findIndex((addr: any) => addr.id === selectedAddress.id)
          if (index !== -1) {
            setSelectedItem(index)
          }
        }
      }
    } catch (error) {
      console.error('Error loading addresses:', error)
    }
  }

  const saveAddress = async () => {
    if (!newAddress.title || !newAddress.address || !newAddress.phoneNumber || !newAddress.email) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios')
      return
    }

    setLoading(true)
    try {
      // 1. Call API
      await updateAddress({
        city: newAddress.city || "EC-L-LOJA",
        phone: newAddress.phoneNumber,
        address_1: newAddress.address,
        email: newAddress.email,
        postcode: newAddress.zipCode || "110108"
      })

      // 2. Update Local Storage
      let updatedAddresses
      if (newAddress.id && newAddress.id !== 0) {
        // Edit existing
        updatedAddresses = savedAddresses.map(addr =>
          addr.id === newAddress.id
            ? {
              ...addr,
              title: newAddress.title,
              phoneNumber: newAddress.phoneNumber,
              address: newAddress.address,
              city: newAddress.city,
              zipCode: newAddress.zipCode,
              email: newAddress.email,
              isDefault: newAddress.isDefault
            }
            : addr
        )
      } else {
        // Add new
        const addressToAdd = {
          id: Date.now(),
          title: newAddress.title,
          phoneNumber: newAddress.phoneNumber,
          address: newAddress.address, // Store raw address for consistency
          city: newAddress.city,
          zipCode: newAddress.zipCode,
          email: newAddress.email,
          mo: 'Móvil',
          isDefault: newAddress.isDefault
        }
        updatedAddresses = [...savedAddresses, addressToAdd]
      }


      await AsyncStorage.setItem('@toners_addresses', JSON.stringify(updatedAddresses))
      setSavedAddresses(updatedAddresses)
      setModalVisible(false)
      setNewAddress({
        id: 0,
        title: '',
        phoneNumber: '',
        address: '',
        city: '',
        zipCode: '',
        email: '',
        isDefault: false
      })
      Alert.alert('Éxito', 'Dirección guardada y actualizada')
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la dirección en el servidor, pero se guardó localmente.')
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
        isDefault: item.isDefault || false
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
        isDefault: false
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
        await AsyncStorage.setItem('@toners_selected_address', JSON.stringify(savedAddresses[selectedItem]))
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
        <HeaderContainer value={t('transData.changeAddress')} onPress={() => navigation.goBack()} />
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
                  style={[
                    styles.menuItemContent,
                    { shadowColor: '#000' },
                  ]}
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
                    <View style={[external.fd_row, external.ai_center]}>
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
                          { color: textColorStyle },
                        ]}
                      >
                        {t(item.title)}
                      </Text>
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
                            index === selectedItem
                              ? textColorStyle
                              : '#9BA6B8',
                          paddingVertical: windowHeight(2),
                          fontSize: fontSizes.FONT16,
                        },
                      ]}
                    >
                      {item.address} {item.city ? `, ${item.city}` : ''} {item.zipCode ? ` ${item.zipCode}` : ''}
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
            <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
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
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ width: '100%' }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : -200}
            >
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                <View
                  style={[external.fd_row, external.ai_center, external.js_space]}
                >
                  <Text
                    style={[commonStyles.titleText19, { color: textColorStyle }]}
                  >
                    {newAddress.id ? 'Editar dirección' : 'Añadir nueva dirección'}
                  </Text>
                  <Pressable onPress={closeModal}>
                    <Cross />
                  </Pressable>
                </View>
                <SolidLine />

                {/* Map Button */}
                <View style={[external.mt_10, external.mb_10]}>
                  <NavigationButton
                    backgroundColor={appColors.primary}
                    title={'📍 Seleccionar en el mapa'}
                    color={appColors.screenBg}
                    onPress={() => {
                      setModalVisible(false) // Close modal temporarily
                      navigation.navigate('MapAddressScreen', { returnScreen: 'ChangeAddressScreen' })
                    }}
                  />
                  <Text style={[commonStyles.subtitleText, external.mt_5, { textAlign: 'center', fontSize: 12 }]}>
                    O ingresa los datos manualmente:
                  </Text>
                </View>

                <TextInputs
                  title={'Direccion'}
                  placeHolder={'Direccion'}
                  value={newAddress.address}
                  onChangeText={(text) => setNewAddress({ ...newAddress, address: text })}
                />
                <TextInputs
                  title={'Referencia'}
                  placeHolder={'Referencia (e.g. Casa de dos pisos, café)'}
                  value={newAddress.title}
                  onChangeText={(text) => setNewAddress({ ...newAddress, title: text })}
                />
                <View style={[external.fd_row, external.ai_center]}>
                  <View style={{ width: '48%' }}>
                    <TextInputs
                      title={'Ciudad'}
                      placeHolder={'Ciudad'}
                      value={newAddress.city}
                      onChangeText={(text) => setNewAddress({ ...newAddress, city: text })}
                    />
                  </View>
                  <View style={{ width: '48%', marginLeft: 10 }}>
                    <TextInputs
                      title={'Codigo postal'}
                      placeHolder={'Codigo postal'}
                      value={newAddress.zipCode}
                      onChangeText={(text) => setNewAddress({ ...newAddress, zipCode: text })}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                <TextInputs
                  title={'Numero de telefono'}
                  placeHolder={'Numero de telefono'}
                  value={newAddress.phoneNumber}
                  onChangeText={(text) => setNewAddress({ ...newAddress, phoneNumber: text })}
                  keyboardType="phone-pad"
                />
                <TextInputs
                  title={'Email'}
                  placeHolder={'Correo electrónico'}
                  value={newAddress.email}
                  onChangeText={(text) => setNewAddress({ ...newAddress, email: text })}
                  keyboardType="email-address"
                />
                <View style={[external.fd_row]}>
                  <CheckBox
                    checked={newAddress.isDefault}
                    onPress={() => setNewAddress({ ...newAddress, isDefault: !newAddress.isDefault })}
                  />
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      external.ph_5,
                      { color: textColorStyle },
                    ]}
                  >
                    Hacer como predeterminado
                  </Text>
                </View>
                <View
                  style={[
                    external.fd_row,
                    external.ai_center,
                    external.js_space,
                    external.mt_30,
                  ]}
                >
                  <View style={{ width: 170 }}>
                    <NavigationButton
                      backgroundColor={appColors.screenBg}
                      title={'Cancelar'}
                      color={textColorStyle}
                      borderWidth={0.3}
                      onPress={closeModal}
                    />
                  </View>
                  <View style={{ width: 170 }}>
                    <NavigationButton
                      backgroundColor={'#4D66FF'}
                      title={loading ? 'Guardando...' : 'Guardar'}
                      color={appColors.screenBg}
                      onPress={saveAddress}
                      disabled={loading}
                    />
                  </View>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          }
        />
      </View>
    </View>
  )
}
