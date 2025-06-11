import i18next, { InitOptions } from 'i18next'
import { initReactI18next } from 'react-i18next'

import es from './es.json'

const i18nOptions: InitOptions = {
  compatibilityJSON: 'v4',
  lng: 'es',
  resources: {
    es: es,
  },
}

i18next.use(initReactI18next).init(i18nOptions)

export default i18next
