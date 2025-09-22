import { createI18n } from 'vue-i18n'


import enUS from './en-US'
import deDE from './de-DE'
import frFR from './fr-FR'

export default createI18n({
  legacy: false,
  locale: 'en-US',
  fallbackLocale: 'en-US',
  messages: {
    'en-US': enUS,
    'de-DE': deDE,
    'fr-FR': frFR
  }
})
