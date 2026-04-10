// app.config.js — extends app.json with PostHog environment variables
// Environment variables are read at build time; values come from .env

const baseConfig = require('./app.json')

module.exports = {
  ...baseConfig.expo,
  extra: {
    ...baseConfig.expo.extra,
    posthogProjectToken: process.env.EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN,
    posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST,
  },
}
