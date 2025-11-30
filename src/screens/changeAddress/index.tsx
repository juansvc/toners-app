import { Pressable, Text, TouchableOpacity, View, ScrollView, Alert } from 'react-native'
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
import { Cross } from '@src/utils/icon'
import { useValues } from '@App'
import { LinearGradient } from 'expo-linear-gradient'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useIsFocused } from '@react-navigation/native'

interface ChangeAddressScreenProps {
  navigation: {
    navigate: (screen: string) => void
    goBack: () => void
  }
}

export function ChangeAddressScreen({ navigation, route }: any) {
  const [selectedItem, setSelectedItem] = useState<number | null>(null)
  const [isModalVisible, setModalVisible] = useState<boolean>(false)
  const [savedAddresses, setSavedAddresses] = useState<any[]>([])
  const [newAddress, setNewAddress] = useState({
    title: '',
    phoneNumber: '',
    address: '',
    city: '',
    zipCode: '',
    isDefault: false
  })
  const isFocused = useIsFocused()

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
    if (!newAddress.title || !newAddress.address || !newAddress.phoneNumber) {
      Alert.alert('Error', 'Por favor completa los campos obligatorios')
      return
    }

    try {
      const addressToAdd = {
        id: Date.now(),
        title: newAddress.title,
        phoneNumber: newAddress.phoneNumber,
        address: `${newAddress.address}, ${newAddress.city} ${newAddress.zipCode}`,
        mo: 'Móvil',
        fullAddress: newAddress // Guardar objeto completo para edición futura si es necesario
      }

      const updatedAddresses = [...savedAddresses, addressToAdd]
      await AsyncStorage.setItem('@toners_addresses', JSON.stringify(updatedAddresses))
      setSavedAddresses(updatedAddresses)
      setModalVisible(false)
      setNewAddress({
        title: '',
        phoneNumber: '',
        address: '',
        city: '',
        zipCode: '',
        isDefault: false
      })
      Alert.alert('Éxito', 'Dirección guardada correctamente')
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la dirección')
    }
  }

  const closeModal = (): void => {
    setModalVisible(false)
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
                      { flexDirection: viewRTLStyle },
                    ]}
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
                        { color: textColorStyle },
                      ]}
                    >
                      {t(item.title)}
                    </Text>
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
                      {t(item.address)}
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

        <TouchableOpacity onPress={() => setModalVisible(true)}>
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
            <View>
              <View
                style={[external.fd_row, external.ai_center, external.js_space]}
              >
                <Text
                  style={[commonStyles.titleText19, { color: textColorStyle }]}
                >
                  Añadir nueva dirección
                </Text>
                <Pressable onPress={closeModal}>
                  <Cross />
                </Pressable>
              </View>
              <SolidLine />
              <TextInputs
                title={'Titulo'}
                placeHolder={'Titulo (e.g. Casa)'}
                value={newAddress.title}
                onChangeText={(text) => setNewAddress({ ...newAddress, title: text })}
              />
              <TextInputs
                title={'Numero de telefono'}
                placeHolder={'Numero de telefono'}
                value={newAddress.phoneNumber}
                onChangeText={(text) => setNewAddress({ ...newAddress, phoneNumber: text })}
                keyboardType="phone-pad"
              />
              <TextInputs
                title={'Direccion'}
                placeHolder={'Direccion'}
                value={newAddress.address}
                onChangeText={(text) => setNewAddress({ ...newAddress, address: text })}
              />
              <View style={[external.fd_row, external.ai_center]}>
                <View style={{ width: '45%', marginHorizontal: 10 }}>
                  <TextInputs
                    title={'Ciudad'}
                    placeHolder={'Ciudad'}
                    value={newAddress.city}
                    onChangeText={(text) => setNewAddress({ ...newAddress, city: text })}
                  />
                </View>
                <View style={{ width: '45%', marginHorizontal: 10 }}>
                  <TextInputs
                    title={'Codigo postal'}
                    placeHolder={'Codigo postal'}
                    value={newAddress.zipCode}
                    onChangeText={(text) => setNewAddress({ ...newAddress, zipCode: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>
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
                    title={'Guardar'}
                    color={appColors.screenBg}
                    onPress={saveAddress}
                  />
                </View>
              </View>
            </View>
          }
        />
      </View>
    </View>
  )
}
