// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    '@nuxt/image',
    '@vite-pwa/nuxt',
    '@nuxtjs/color-mode',
    '@vueuse/nuxt'
  ],

  runtimeConfig: {
    public: {
      apiBase: process.env.API_BASE || 'http://localhost:5000/api',
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY
    }
  },

  app: {
    head: {
      title: 'DocMind — Chat with your documents',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' },
        { name: 'description', content: 'DocMind helps you understand your documents faster through AI-powered conversations. Chat with your PDFs today.' },
        { property: 'og:title', content: 'DocMind — Chat with your documents' },
        { property: 'og:description', content: 'Understand your PDFs faster with AI.' },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co https://api.groq.com https://api-inference.huggingface.co wss://*.supabase.co;" }
      ],
      link: [
        { rel: 'preconnect', href: 'https://api-inference.huggingface.co' },
        { rel: 'preconnect', href: 'https://api.groq.com' },
        { rel: 'icon', type: 'image/png', href: '/favicon.png' }
      ]
    }
  },

  colorMode: {
    classSuffix: '',
    preference: 'light',
    fallback: 'light',
    storageKey: 'theme'
  },

  nitro: {
    preset: 'vercel',
    routeRules: {
      '/api/**': { proxy: process.env.BACKEND_URL + '/api/**' }
    }
  },

  vite: {
    build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            pdfjs: ['pdfjs-dist']
          }
        }
      }
    }
  },

  pwa: {
    manifest: {
      name: 'DocMind',
      short_name: 'DocMind',
      description: 'AI-powered PDF chat assistant',
      theme_color: '#2563EB',
      background_color: '#F3F4F6',
      display: 'standalone',
      start_url: '/dashboard',
      icons: [
        { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png' }
      ]
    },
    workbox: {
      navigateFallback: '/'
    }
  }
})
