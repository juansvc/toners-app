import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { useValues } from '@src/context/valuesContext'
import { LinearGradient } from 'expo-linear-gradient'
import appColors from '@src/themes/appColors'
import { HeaderContainer, SolidLine } from '@src/commonComponents'
import { tfacturaApiService } from '@src/services/api'
import styles from './style.css'

interface UserInfoScreenProps {
  navigation: {
    goBack: () => void
  }
}

export function UserInfoScreen({ navigation }: UserInfoScreenProps) {
  const {
    textColorStyle,
    linearColorStyle,
    bgFullStyle,
    isDark,
  } = useValues()

  const [loading, setLoading] = useState(true)
  const [userInfo, setUserInfo] = useState<any>(null)

  const colors: any = isDark
    ? ['#43454A', '#24262C']
    : [appColors.screenBg, appColors.screenBg]

  useEffect(() => {
    loadUserInfo()
  }, [])

  const loadUserInfo = async () => {
    try {
      setLoading(true)
      const data = await tfacturaApiService.getMe()
      setUserInfo(data)
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error cargando información del usuario')
      navigation.goBack()
    } finally {
      setLoading(false)
    }
  }

  const renderInfoRow = (label: string, value: string) => (
    <View>
      <View style={[external.p_15]}>
        <Text style={[commonStyles.subtitleText, { color: '#9BA6B8' }]}>
          {label}
        </Text>
        <Text style={[commonStyles.titleText19, { color: textColorStyle, marginTop: 4 }]}>
          {value || 'N/A'}
        </Text>
      </View>
      <SolidLine />
    </View>
  )

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <View style={[external.ph_20]}>
        <HeaderContainer
          value="Información de Usuario"
          onPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={[external.mh_20]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {loading ? (
          <View style={[external.mt_40, external.ai_center]}>
            <ActivityIndicator size="large" color={textColorStyle} />
            <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 10 }]}>
              Cargando información...
            </Text>
          </View>
        ) : userInfo ? (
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
              style={[styles.menuItemContent, { borderRadius: 8, alignItems: 'flex-start' }]}
            >
              <Text style={[{ color: '#3d70c2ff', textAlign: 'center', fontSize: 12, padding: 8 }]}>*Esta información será usada para facturación</Text>
              {renderInfoRow('Nombre Completo', userInfo.name)}
              {renderInfoRow('Tipo de Documento', userInfo.type_document)}
              {renderInfoRow('Cédula/RUC', userInfo.tax_id)}
              {renderInfoRow('Email', userInfo.email)}
              {renderInfoRow('Teléfono', userInfo.phone)}
              {renderInfoRow('Celular', userInfo.mobile)}
              {renderInfoRow('Dirección', userInfo.street)}
            </LinearGradient>
          </LinearGradient>
        ) : null}
      </ScrollView>
    </View>
  )
}
