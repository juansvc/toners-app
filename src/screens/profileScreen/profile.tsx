import { RightArrow } from '@src/assets/icons/rightArrow'
import { useValues } from '@src/context/valuesContext'
import { profileData } from '@src/data/profileData'
import { RequireLoginView } from '@src/commonComponents/requireLoginView'
import { logoutUser } from '@src/services/authService'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { LinearGradient } from 'expo-linear-gradient'
import { usePostHog } from 'posthog-react-native'
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native'
import styles from './style.css'

export function ProfileScreen({ navigation }: any) {
  const {
    isAuthenticated,
    textColorStyle,
    linearColorStyle,
    bgFullStyle,
    isDark,
    viewRTLStyle,
    textRTLStyle,
    imageRTLStyle,
    t,
    setIsAuthenticated,
    setIsDark,
  } = useValues()

  const posthog = usePostHog()

  const colors: any = isDark
    ? ['#43454A', '#24262C']
    : [appColors.screenBg, appColors.screenBg]

  // Función para manejar el cierre de sesión
  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sí, cerrar sesión',
          onPress: async () => {
            console.log('Cerrando sesión...')
            posthog.capture('user_logged_out')
            posthog.reset()
            await logoutUser() // Llama a la función para limpiar AsyncStorage
            setIsAuthenticated(false) // Actualiza el estado global para indicar que ya no está autenticado
            console.log('Estado de autenticación actualizado a false.')
          },
          style: 'destructive', // Estilo para iOS
        },
      ],
      { cancelable: true }, // Permite cerrar la alerta tocando fuera
    )
  }

  const handleItemPress = (item: (typeof profileData)[0]) => {
    if (item.isLogout) {
      handleLogout()
    } else if (item.screenName) {
      if (item.screenName === 'ChangeAddressScreen') {
        navigation.navigate(item.screenName, { isSelectionMode: false })
      } else {
        navigation.navigate(item.screenName)
      }
    }
  }

  if (!isAuthenticated) {
    return <RequireLoginView title="Mi Perfil" message="Inicia sesión para ver y editar los datos de tu perfil." />
  }

  return (
    <View style={[styles.viewContainer, { backgroundColor: bgFullStyle }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[external.mt_10]}>
          {profileData.map((item, index) => (
            <Pressable
              key={index}
              onPress={() =>
                item.isDarkMode ? setIsDark(!isDark) : handleItemPress(item)
              }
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
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.titleText,
                          { color: textColorStyle },
                          { textAlign: textRTLStyle },
                        ]}
                      >
                        {item.title ? t(item.title) : item.title}
                      </Text>
                    </View>
                    <View
                      style={{
                        minWidth: 24,
                        height: 24,
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                      }}
                    >
                      {item.isDarkMode ? (
                        <View
                          style={{
                            transform: [{ scale: imageRTLStyle * 0.9 }],
                          }}
                        >
                          <Switch
                            value={isDark}
                            onValueChange={val => setIsDark(val)}
                            trackColor={{
                              false: '#767577',
                              true: appColors.primary,
                            }}
                            thumbColor={isDark ? '#fff' : '#f4f3f4'}
                          />
                        </View>
                      ) : (
                        <View style={{ transform: [{ scale: imageRTLStyle }] }}>
                          <RightArrow />
                        </View>
                      )}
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
