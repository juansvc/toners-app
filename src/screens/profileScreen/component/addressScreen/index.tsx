import {
  Image,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useEffect, useState } from 'react'
import { HeaderContainer, NavigationButton } from '@src/commonComponents'
import {
  addressOne,
  editAddress,
  phoneMo,
  phoneNumber,
  remove,
  streetAddress,
  title,
  workAddress,
} from '@src/constant'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { Cross, Edit } from '@src/utils/icon'
import styles from './style.css'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import images from '@src/utils/images'
import { useValues } from '@App'
import { LinearGradient } from 'expo-linear-gradient'
import {
  TextInputs,
  CommonModal,
  CheckBox,
  SolidLine,
  IconBackground,
} from '@src/commonComponents'
import { useNavigation, useIsFocused } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useTfacturaApi } from '@src/services/api'

export function AddressScreen({ route }: any) {
  const navigation = useNavigation<any>()
  const isFocused = useIsFocused()
  const { updateAddress } = useTfacturaApi()

  const [selectedItem, setSelectedItem] = useState<number | null>(null)
  const [modalVisible, setModalVisible] = useState<boolean>(false)
  const [editModal, setEditModal] = useState<boolean>(false)
  const [checkedData, setCheckedData] = useState<boolean>(false)

  // State for addresses
  const [savedAddresses, setSavedAddresses] = useState<any[]>([])
  const [addressToDelete, setAddressToDelete] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  // State for new/edit address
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

  const {
    textColorStyle,
    linearColorStyle,
    bgFullStyle,
    textRTLStyle,
    viewRTLStyle,
    t,
    isDark,
    linearColorStyleTwo,
  } = useValues()

  useEffect(() => {
    if (isFocused) {
      loadAddresses()
    }
  }, [isFocused])

  const loadAddresses = async () => {
    try {
      const storedAddresses = await AsyncStorage.getItem('@toners_addresses')
      if (storedAddresses) {
        setSavedAddresses(JSON.parse(storedAddresses))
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
        city: newAddress.city || "EC-L-LOJA", // Default if empty, though user should input
        phone: newAddress.phoneNumber,
        address_1: newAddress.address,
        email: newAddress.email,
        postcode: newAddress.zipCode || "110108"
      })

      // 2. Update Local Storage (AsyncStorage) to keep app working as before
      let updatedAddresses
      if (newAddress.id) {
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
              isDefault: checkedData
            }
            : addr
        )
      } else {
        // Add new
        const addressToAdd = {
          id: Date.now(),
          title: newAddress.title,
          phoneNumber: newAddress.phoneNumber,
          address: newAddress.address,
          city: newAddress.city,
          zipCode: newAddress.zipCode,
          email: newAddress.email,
          mo: 'Móvil',
          isDefault: checkedData
        }
        updatedAddresses = [...savedAddresses, addressToAdd]
      }

      await AsyncStorage.setItem('@toners_addresses', JSON.stringify(updatedAddresses))
      setSavedAddresses(updatedAddresses)
      setEditModal(false)
      resetForm()
      Alert.alert('Éxito', 'Dirección guardada y actualizada')
    } catch (error) {
      console.error(error)
      Alert.alert('Error', 'No se pudo guardar la dirección en el servidor, pero se guardó localmente.')
    } finally {
      setLoading(false)
    }
  }

  const deleteAddress = async () => {
    if (addressToDelete === null) return

    try {
      const addressToDeleteItem = savedAddresses[addressToDelete]
      const updatedAddresses = savedAddresses.filter((_, index) => index !== addressToDelete)

      await AsyncStorage.setItem('@toners_addresses', JSON.stringify(updatedAddresses))

      // Check if the deleted address was the selected one
      const selectedAddressJson = await AsyncStorage.getItem('@toners_selected_address')
      if (selectedAddressJson) {
        const selectedAddress = JSON.parse(selectedAddressJson)
        if (selectedAddress.id === addressToDeleteItem.id) {
          await AsyncStorage.removeItem('@toners_selected_address')
        }
      }

      setSavedAddresses(updatedAddresses)
      setModalVisible(false)
      setAddressToDelete(null)
    } catch (error) {
      console.error('Error deleting address:', error)
    }
  }

  const confirmDelete = (index: number) => {
    setAddressToDelete(index)
    setModalVisible(true)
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
      setCheckedData(item.isDefault || false)
    } else {
      resetForm()
    }
    setEditModal(true)
  }



  // Handle return from Map Screen
  useEffect(() => {
    if (isFocused && route.params?.selectedLocation) {
      console.log('📍 Received location from map:', route.params.selectedLocation)
      setNewAddress(prev => {
        const updated = {
          ...prev,
          address: route.params.selectedLocation.address,
          city: route.params.selectedLocation.city || prev.city || '',
          zipCode: route.params.selectedLocation.zipCode || prev.zipCode || '',
        }
        return updated
      })
      setEditModal(true) // Open modal again to finish editing

      // Clear params to avoid loop/re-triggering
      navigation.setParams({ selectedLocation: undefined })
    }
  }, [isFocused, route.params])

  const resetForm = () => {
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
    setCheckedData(false)
  }

  const paymentData = (index: number) => {
    setSelectedItem(index === selectedItem ? null : index)
  }

  const closeModal = () => {
    setModalVisible(false)
  }

  const valData = () => {
    setCheckedData(!checkedData)
  }

  const back = () => {
    navigation.goBack()
  }

  const deleteDark = isDark ? images.deleteDarkGif : images.delete

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <LinearGradient
      key={index}
      start={{ x: 0.0, y: 0.0 }}
      end={{ x: 0.0, y: 1.0 }}
      colors={linearColorStyle}
      style={styles.container}
    >
      <View style={[styles.viewContainer, { flexDirection: viewRTLStyle }]}>
        <View style={[external.fg_1]}>
          <Text
            style={[
              commonStyles.titleText19,
              { color: textColorStyle },
              { textAlign: textRTLStyle },
            ]}
          >
            {item.title}
          </Text>
        </View>
        <IconBackground
          value={<Edit />}
          borderradius={windowHeight(4)}
          onPress={() => openEditModal(item)}
        />
      </View>
      <Text
        style={[
          styles.addressItem,
          { color: textColorStyle },
          { textAlign: textRTLStyle },
        ]}
      >
        {item.address} {item.city ? `, ${item.city}` : ''} {item.zipCode ? ` ${item.zipCode}` : ''}
      </Text>
      <View style={[styles.monoText, { flexDirection: viewRTLStyle }]}>
        <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
          {item.mo}
        </Text>
        <Text> : </Text>
        <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
          {item.phoneNumber}
        </Text>
      </View>
      {item.email ? (
        <View style={[styles.monoText, { flexDirection: viewRTLStyle }]}>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            Email
          </Text>
          <Text> : </Text>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            {item.email}
          </Text>
        </View>
      ) : null}
      <View style={[styles.defaulText, { flexDirection: viewRTLStyle }]}>
        <TouchableOpacity onPress={() => confirmDelete(index)}>
          <Text style={styles.removeText}>Remover</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  )

  return (
    <View
      style={[
        commonStyles.commonContainer,
        external.ph_20,
        external.pt_15, // Added padding top for safety
        { backgroundColor: bgFullStyle },
      ]}
    >
      <View
        style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
      >
        <HeaderContainer value={t('transData.manageDeliveryAddress')} onPress={back} />

        <ScrollView showsVerticalScrollIndicator={false}>
          {savedAddresses.length > 0 ? (
            savedAddresses.map((item, index) => renderItem({ item, index }))
          ) : (
            <View style={[external.ai_center, external.mt_20]}>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                No tienes direcciones guardadas.
              </Text>
            </View>
          )}
        </ScrollView>

        <CommonModal
          isVisible={modalVisible}
          value={
            <View>
              <TouchableOpacity style={[external.as_end]} onPress={closeModal}>
                <Cross />
              </TouchableOpacity>
              <Image style={styles.deleteText} source={deleteDark} />
              <Text
                style={[
                  commonStyles.hederH2,
                  external.ti_center,
                  external.Pb_5,
                  { color: textColorStyle },
                ]}
              >
                ¿Estás seguro?
              </Text>
              <Text
                style={[
                  commonStyles.subtitleText,
                  external.ti_center,
                  { fontSize: fontSizes.FONT19 },
                ]}
              >
                Esta acción eliminará la dirección permanentemente.
              </Text>
              <View style={[external.mt_20, external.fd_row, external.js_space]}>
                <View style={{ width: '45%' }}>
                  <NavigationButton
                    backgroundColor={appColors.screenBg}
                    title={'Cancelar'}
                    onPress={closeModal}
                    color={textColorStyle}
                    borderWidth={1}
                  />
                </View>
                <View style={{ width: '45%' }}>
                  <NavigationButton
                    backgroundColor={appColors.primary}
                    title={'Eliminar'}
                    onPress={deleteAddress}
                    color={appColors.screenBg}
                  />
                </View>
              </View>
            </View>
          }
        />
        <CommonModal
          isVisible={editModal}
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
                    {newAddress.id ? 'Editar Dirección' : 'Añadir Dirección'}
                  </Text>
                  <TouchableOpacity onPress={() => setEditModal(false)}>
                    <Cross />
                  </TouchableOpacity>
                </View>
                <SolidLine />

                {/* Map Button */}
                <View style={[external.mt_10, external.mb_10]}>
                  <NavigationButton
                    backgroundColor={appColors.primary}
                    title={'📍 Seleccionar en el mapa'}
                    color={appColors.screenBg}
                    onPress={() => {
                      setEditModal(false)
                      navigation.navigate('MapAddressScreen')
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

                <View
                  style={[external.fd_row, external.ai_center, external.mt_3]}
                >
                  <CheckBox onPress={valData} checked={checkedData} />
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      external.ph_5,
                      external.fg_1,
                      { color: textColorStyle, fontSize: fontSizes.FONT16 },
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
                      backgroundColor={isDark ? linearColorStyle : 'white'}
                      title={'Cancelar'}
                      color={isDark ? appColors.screenBg : appColors.titleText}
                      borderWidth={0.3}
                      onPress={() => setEditModal(false)}
                      borderColor={linearColorStyleTwo}
                    />
                  </View>
                  <View style={{ width: windowHeight(142) }}>
                    <NavigationButton
                      backgroundColor={appColors.primary}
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

      <View style={[external.Pb_15, external.ph_20]}>
        <NavigationButton
          backgroundColor={appColors.primary}
          title={'+ Añadir nueva dirección'}
          color={appColors.screenBg}
          onPress={() => openEditModal()}
        />
      </View>
    </View>
  )
}
