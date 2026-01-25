export const validateEmail = (email: string): string => {
  const emailRegex: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) ? '' : 'Correo electrónico inválido'
}

export const validatePassword = (password: string): string => {
  return password.length >= 6 ? '' : 'La contraseña debe tener al menos 6 caracteres'
}

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string,
): string => {
  return password === confirmPassword ? '' : 'Las contraseñas no coinciden'
}

export const validateCedula = (cedula: string): boolean => {
  if (cedula.length !== 10) return false

  const digits = cedula.split('').map(Number)
  const provinceCode = parseInt(cedula.substring(0, 2))

  if (provinceCode < 1 || provinceCode > 24) return false

  const lastDigit = digits[9]
  let sum = 0

  for (let i = 0; i < 9; i++) {
    let value = digits[i]
    if (i % 2 === 0) {
      value *= 2
      if (value > 9) value -= 9
    }
    sum += value
  }

  const calculatedCheck = sum % 10 === 0 ? 0 : 10 - (sum % 10)
  return calculatedCheck === lastDigit
}

export const getUserType = (value: string): 'email' | 'ci' => {
  // Simple check: if it contains @, it's an email
  if (value.includes('@')) {
    return 'email'
  }
  // Otherwise assume it's a CI (could add more checks like isNumeric)
  return 'ci'
}
