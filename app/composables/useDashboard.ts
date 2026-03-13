import { createSharedComposable } from '@vueuse/core'

const _useDashboard = () => {
  const route = useRoute()
  const router = useRouter()

  defineShortcuts({
    'g-h': () => router.push('/'),
    'g-m': () => router.push('/modules')
  })
}

export const useDashboard = createSharedComposable(_useDashboard)
