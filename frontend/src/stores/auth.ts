import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

const ROLES = [
  'Head of Eng',
  'Product Lead',
  'Engineering Manager',
  'Team Lead',
  'CTO',
  'VP of Operations',
] as const

function pickRole() {
  return ROLES[Math.floor(Math.random() * ROLES.length)]!
}

function makeInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '··'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return (parts[0]![0]! + parts[1]![0]!).toUpperCase()
}

export const useAuthStore = defineStore('auth', () => {
  const name = ref<string>('')
  const role = ref<string>(pickRole())

  const isAuthenticated = computed(() => name.value.trim().length > 0)
  const initials = computed(() => makeInitials(name.value))
  const shortName = computed(() => {
    const parts = name.value.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return ''
    if (parts.length === 1) return parts[0]!
    return `${parts[0]} ${parts[1]![0]}.`
  })

  function login(input: string) {
    const trimmed = input.trim()
    if (!trimmed) return
    name.value = trimmed
    role.value = pickRole()
  }

  function logout() {
    name.value = ''
    role.value = pickRole()
  }

  return {
    name,
    role,
    isAuthenticated,
    initials,
    shortName,
    login,
    logout,
  }
})
