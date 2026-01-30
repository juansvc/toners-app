import React from 'react'
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native'
import {
    TextInputs,
    CheckBox,
    SolidLine,
    NavigationButton,
} from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import appColors from '@src/themes/appColors'
import { Cross } from '@src/utils/icon'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import { validateEmail } from '@src/utils/validation'

interface AddressFormProps {
    newAddress: any
    setNewAddress: (address: any) => void
    setEditModal: (visible: boolean) => void
    navigation: any
    checkedData: boolean
    valData: () => void
    loading: boolean
    saveAddress: () => void
}

export const AddressForm: React.FC<AddressFormProps> = ({
    newAddress,
    setNewAddress,
    setEditModal,
    navigation,
    checkedData,
    valData,
    loading,
    saveAddress,
}) => {
    const {
        textColorStyle,
        linearColorStyle,
        linearColorStyleTwo,
        isDark,
    } = useValues()

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
            // Fixed: Removed negative offset which was causing keyboard overlap issues on Android
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
                keyboardShouldPersistTaps="handled"
            >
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
                    onChangeText={(text: string) => setNewAddress({ ...newAddress, address: text })}
                />
                <TextInputs
                    title={'Referencia'}
                    placeHolder={'Referencia (e.g. Casa de dos pisos, café)'}
                    value={newAddress.title}
                    onChangeText={(text: string) => setNewAddress({ ...newAddress, title: text })}
                />
                <View style={[external.fd_row, external.ai_center]}>
                    <View style={{ width: '48%' }}>
                        <TextInputs
                            title={'Ciudad'}
                            placeHolder={'Ciudad'}
                            value={newAddress.city}
                            onChangeText={(text: string) => {
                                const clean = text.replace(/[^a-zA-Z\s]/g, '')
                                setNewAddress({ ...newAddress, city: clean })
                            }}
                            maxLength={20}
                        />
                    </View>
                    <View style={{ width: '48%', marginLeft: 10 }}>
                        <TextInputs
                            title={'Codigo postal'}
                            placeHolder={'Codigo postal'}
                            value={newAddress.zipCode}
                            onChangeText={(text: string) => {
                                const clean = text.replace(/[^0-9]/g, '')
                                setNewAddress({ ...newAddress, zipCode: clean })
                            }}
                            keyboardType="numeric"
                            maxLength={6}
                        />
                    </View>
                </View>
                <TextInputs
                    title={'Numero de telefono'}
                    placeHolder={'Numero de telefono'}
                    value={newAddress.phoneNumber}
                    onChangeText={(text: string) => {
                        const clean = text.replace(/[^0-9]/g, '')
                        setNewAddress({ ...newAddress, phoneNumber: clean })
                    }}
                    keyboardType="phone-pad"
                    maxLength={10}
                />
                <TextInputs
                    title={'Email'}
                    placeHolder={'Correo electrónico'}
                    value={newAddress.email}
                    onChangeText={(text: string) => setNewAddress({ ...newAddress, email: text })}
                    keyboardType="email-address"
                    validation={() => validateEmail(newAddress.email) || true}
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
    )
}
