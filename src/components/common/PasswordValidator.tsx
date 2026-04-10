import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { InputCheck } from '@src/utils/icon'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'

interface PasswordRequirementProps {
  label: string
  isMet: boolean
}

const PasswordRequirement = ({ label, isMet }: PasswordRequirementProps) => (
  <View style={styles.requirementRow}>
    <View style={styles.iconContainer}>
      {isMet ? (
        <InputCheck color={appColors.success || '#4CAF50'} size={14} />
      ) : (
        <View style={styles.emptyCircle} />
      )}
    </View>
    <Text style={[styles.requirementText, isMet && styles.metRequirementText]}>
      {label}
    </Text>
  </View>
)

interface PasswordValidatorProps {
  password: string
}

export function PasswordValidator({ password }: PasswordValidatorProps) {
  if (!password) return null

  const minLength = password.length >= 6
  const hasUpperCase = /[A-Z]/.test(password)
  const hasLowerCase = /[a-z]/.test(password)

  return (
    <View style={styles.container}>
      <PasswordRequirement label="Mínimo 6 caracteres" isMet={minLength} />
      <PasswordRequirement label="Al menos una mayúscula" isMet={hasUpperCase} />
      <PasswordRequirement label="Al menos una minúscula" isMet={hasLowerCase} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: -10,
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconContainer: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCircle: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CCC',
  },
  requirementText: {
    fontSize: 12,
    color: '#888',
    marginLeft: 4,
  },
  metRequirementText: {
    color: appColors.success || '#4CAF50',
  },
})
