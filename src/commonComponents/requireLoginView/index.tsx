import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import appColors from '@src/themes/appColors'
import { ProfileTab } from '@src/utils/icon'
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

interface Props {
  title?: string
  message?: string
}

export function RequireLoginView({
  title = 'Inicia sesión',
  message = 'Debes iniciar sesión para acceder a esta sección o función.',
}: Props) {
  const { bgFullStyle, textColorStyle, isDark } = useValues()
  const navigation = useNavigation<any>()

  return (
    <View style={[styles.container, { backgroundColor: bgFullStyle }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: isDark ? '#2C2C2E' : '#FFFFFF' },
        ]}
      >
        <View style={styles.iconContainer}>
          <ProfileTab color={appColors.primary} width={30} height={30} />
        </View>
        <Text style={[styles.title, { color: textColorStyle }]}>{title}</Text>
        <Text style={[styles.message, { color: textColorStyle }]}>
          {message}
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.outlineButton, { borderColor: appColors.primary }]}
          onPress={() => navigation.navigate('Register')}
        >
          <Text
            style={[styles.outlineButtonText, { color: appColors.primary }]}
          >
            Crear Cuenta
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 50,
    backgroundColor: 'rgba(17, 150, 212, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    opacity: 0.8,
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: appColors.primary,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  outlineButton: {
    width: '100%',
    height: 50,
    borderWidth: 2,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outlineButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
})
