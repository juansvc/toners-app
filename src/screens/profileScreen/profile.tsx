import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import React from 'react'
import { external } from '@src/style/external.css'
import { profileData } from '@src/data/profileData'
import { RightArrow } from '@src/assets/icons/rightArrow'
import styles from './style.css'
import { useValues } from '@src/context/valuesContext'
import { LinearGradient } from 'expo-linear-gradient'
import appColors from '@src/themes/appColors'
import { logoutUser } from '@src/services/authService'

export function ProfileScreen({ navigation }: any) {
  const {
    textColorStyle,
    linearColorStyle,
    bgFullStyle,
    isDark,
    viewRTLStyle,
    textRTLStyle,
    imageRTLStyle,
    t,
    setIsAuthenticated,
  } = useValues()

  const colors: any = isDark
    ? ['#43454A', '#24262C']
    : [appColors.screenBg, appColors.screenBg]

  // Función para manejar el cierre de sesión
  const handleLogout = async () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Sí, cerrar sesión",
          onPress: async () => {
            console.log("Cerrando sesión...");
            await logoutUser(); // Llama a la función para limpiar AsyncStorage
            setIsAuthenticated(false); // Actualiza el estado global para indicar que ya no está autenticado
            console.log("Estado de autenticación actualizado a false.");
          },
          style: "destructive", // Estilo para iOS
        },
      ],
      { cancelable: true } // Permite cerrar la alerta tocando fuera
    );
  };

  const handleItemPress = (item: (typeof profileData)[0]) => {
    if (item.isLogout) {
      handleLogout();
    } else if (item.screenName) {
      if (item.screenName === 'ChangeAddressScreen') {
        navigation.navigate(item.screenName, { isSelectionMode: false });
      } else {
        navigation.navigate(item.screenName);
      }
    }
  };

  return (
    <View style={[styles.viewContainer, { backgroundColor: bgFullStyle }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[external.mt_10]}>
          {profileData.map((item, index) => (
            <Pressable
              key={index}
              onPress={() => handleItemPress(item)}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={colors}
                style={styles.container}
              >
                <LinearGradient
                  start={{ x: 0.0, y: 0.0 }}
                  end={{ x: 0.0, y: 1.0 }}
                  colors={linearColorStyle}
                  style={styles.menuItemContent}
                >
                  <View
                    style={[
                      external.fd_row,
                      external.ai_center,
                      { flexDirection: viewRTLStyle },
                    ]}
                  >
                    {item.icon}
                    <View style={{ width: '86%' }}>
                      <Text
                        style={[
                          styles.titleText,
                          { color: textColorStyle },
                          { textAlign: textRTLStyle },
                        ]}
                      >
                        {t(item.title)}
                      </Text>
                    </View>
                    <View style={{ transform: [{ scale: imageRTLStyle }] }}>
                      <RightArrow />
                    </View>
                  </View>
                </LinearGradient>
              </LinearGradient>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}
