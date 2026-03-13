// https://nuxt.com/docs/api/configuration/nuxt-config

import path from 'node:path'
import url from 'node:url'
const _dirname = path.dirname(url.fileURLToPath(import.meta.url))

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt'
  ],

  nitro: {
    preset: 'static',
  },

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  ssr: false,

  routeRules: {
    '/api/**': {
      cors: true
    }
  },

  vite: {
    resolve: {
      alias: {
        "#components": url.fileURLToPath(new URL("./app/components", import.meta.url))
      }
    },
    build: {
      minify: 'terser', // ensure minification
      terserOptions: {
        compress: {
          drop_console: true, // remove console logs
          drop_debugger: true
        },
        format: {
          comments: false
        }
      },
      rollupOptions: {
        output: {
          manualChunks: () => 'app.js'
        }
      }
    }
  },

  compatibilityDate: '2024-07-11',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
