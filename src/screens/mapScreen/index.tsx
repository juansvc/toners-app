import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native'
import React, { useState, useEffect } from 'react'
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps'
import * as Location from 'expo-location'
import { useNavigation } from '@react-navigation/native'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { HeaderContainer, NavigationButton } from '@src/commonComponents'
import appColors from '@src/themes/appColors'
import { useValues } from '@src/context/valuesContext'

export function MapAddressScreen({ route }: any) {
    const navigation = useNavigation<any>()
    const { t, bgFullStyle, textColorStyle } = useValues()
    const [location, setLocation] = useState<any>(null)
    const [region, setRegion] = useState<any>({
        latitude: -4.008091, // Loja, Ecuador defaults
        longitude: -79.210547,
        latitudeDelta: 0.015,
        longitudeDelta: 0.0121,
    })
    const [selectedAddress, setSelectedAddress] = useState('')
    const [isGeocoding, setIsGeocoding] = useState(false)

    const [addressDetails, setAddressDetails] = useState({
        city: '',
        zipCode: '',
        address: ''
    })
    const [useNominatimOnly, setUseNominatimOnly] = useState(false)
    const timeoutRef = React.useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync()
            if (status !== 'granted') {
                console.log('Permission to access location was denied')
                return
            }

            let location = await Location.getCurrentPositionAsync({})
            setRegion({
                ...region,
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            })
        })()
    }, [])

    const performReverseGeocoding = async (latitude: number, longitude: number) => {
        try {
            // Race between geocoding and timeout
            const geocodePromise = Location.reverseGeocodeAsync({
                latitude,
                longitude,
            })

            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Geocoding timed out')), 5000)
            )

            const addressResult: any = await Promise.race([geocodePromise, timeoutPromise])

            if (addressResult && addressResult.length > 0) {
                const addr = addressResult[0]
                console.log('📍 Google/Native Address:', addr)

                const parts = []
                // Priority: Street -> Name -> District -> Subregion -> City
                if (addr.street) parts.push(addr.street)
                if (addr.name && addr.name !== addr.street) parts.push(addr.name)

                if (parts.length === 0) {
                    if (addr.district) parts.push(addr.district)
                    if (addr.subregion) parts.push(addr.subregion)
                }

                // Prepare fallback city/zip
                const city = addr.city || addr.subregion || addr.region || ''
                const zipCode = addr.postalCode || ''

                if (parts.length === 0 && city) parts.push(city)

                const addressString = parts.join(', ').trim() || 'Ubicación seleccionada'

                setSelectedAddress(addressString)
                setAddressDetails({
                    city,
                    zipCode,
                    address: addressString
                })
                return true
            }
            return false
        } catch (e) {
            console.log('⚠️ Native geocoding failed/timed out:', e)
            setUseNominatimOnly(true) // Switch to Nominatim for future requests
            return false
        }
    }

    const onRegionChangeComplete = (newRegion: any) => {
        setRegion(newRegion)
        setIsGeocoding(true)
        setSelectedAddress('Buscando dirección...')

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
        }

        timeoutRef.current = setTimeout(async () => {
            try {
                if (useNominatimOnly) {
                    console.log('⚡ Using Nominatim directly (Native previously failed)')
                    await fetchAddressFromNominatim(newRegion.latitude, newRegion.longitude)
                } else {
                    const success = await performReverseGeocoding(newRegion.latitude, newRegion.longitude)

                    if (!success) {
                        console.log('⚠️ Native failed, trying Nominatim fallback...')
                        await fetchAddressFromNominatim(newRegion.latitude, newRegion.longitude)
                    }
                }
            } catch (e) {
                console.log('❌ All geocoding failed:', e)
                fallbackToCoords()
            } finally {
                setIsGeocoding(false)
            }
        }, 500) // Debounce 500ms
    }

    const fetchAddressFromNominatim = async (lat: number, lon: number) => {
        try {
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 5000) // 5s timeout

            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
                {
                    headers: {
                        'User-Agent': 'TonersApp/1.0'
                    },
                    signal: controller.signal
                }
            )
            clearTimeout(timeoutId)

            const data = await response.json()
            console.log('🌍 Nominatim Address:', data)

            if (data && data.address) {
                const addr = data.address
                const road = addr.road || addr.pedestrian || addr.footway || addr.path || ''
                const house_number = addr.house_number || ''
                const suburb = addr.suburb || addr.neighbourhood || ''

                const city = addr.city || addr.town || addr.village || addr.state || addr.county || ''
                const postcode = addr.postcode || ''

                let addressString = ''
                if (road) addressString += road
                if (house_number) addressString += ` ${house_number}`
                if (!road && suburb) addressString += `, ${suburb}`

                if (!addressString) addressString = data.display_name ? data.display_name.split(',')[0] : 'Ubicación seleccionada'

                setSelectedAddress(addressString)
                setAddressDetails({
                    city: city,
                    zipCode: postcode,
                    address: addressString
                })
            } else {
                fallbackToCoords()
            }
        } catch (err) {
            console.log('❌ Nominatim fallback failed:', err)
            fallbackToCoords()
        }
    }

    const fallbackToCoords = () => {
        setSelectedAddress(`Ubicación: ${region.latitude.toFixed(4)}, ${region.longitude.toFixed(4)}`)
        setAddressDetails({
            address: `Ubicación: ${region.latitude.toFixed(4)}, ${region.longitude.toFixed(4)}`,
            city: '',
            zipCode: ''
        })
    }

    const handleConfirm = () => {
        if (isGeocoding) return;

        const returnScreen = (route.params as any)?.returnScreen || 'AddressScreen'

        navigation.navigate(returnScreen, {
            selectedLocation: {
                address: selectedAddress || 'Ubicación seleccionada',
                city: addressDetails.city,
                zipCode: addressDetails.zipCode,
                latitude: region.latitude,
                longitude: region.longitude
            }
        })
    }

    return (
        <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
            <View style={[external.ph_20, external.pt_15]}>
                <HeaderContainer value={'Seleccionar Ubicación'} onPress={() => navigation.goBack()} />
            </View>
            <View style={{ flex: 1 }}>
                <MapView
                    style={StyleSheet.absoluteFillObject}
                    region={region}
                    provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                    onRegionChangeComplete={onRegionChangeComplete}
                >
                    <Marker
                        coordinate={{ latitude: region.latitude, longitude: region.longitude }}
                    />
                </MapView>
                <View style={{
                    position: 'absolute',
                    bottom: 20,
                    left: 20,
                    right: 20,
                    backgroundColor: 'white',
                    padding: 15,
                    borderRadius: 10,
                    elevation: 5
                }}>
                    <Text style={{ marginBottom: 10, color: appColors.titleText }}>
                        {isGeocoding ? '📍 Buscando dirección...' : (selectedAddress || 'Seleccionando ubicación...')}
                    </Text>
                    <NavigationButton
                        title={isGeocoding ? "Cargando..." : "Confirmar Ubicación"}
                        onPress={handleConfirm}
                        backgroundColor={isGeocoding ? '#ccc' : appColors.primary}
                        color={appColors.screenBg}
                        disabled={isGeocoding}
                    />
                </View>
            </View>
        </View>
    )
}
