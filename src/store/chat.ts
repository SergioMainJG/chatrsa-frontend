// src/store/chat.ts (debe estar en src/store, no src/stores)
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Message } from '@/types/message.types'

export const useChatStore = defineStore('chat', () => {
  const onlineUsers = ref<string[]>([])
  const threads = ref<Record<string, Message[]>>({})
  const selectedUser = ref<string | null>(null)
  const isConnected = ref(false)

  const currentThread = computed(() => {
    if (!selectedUser.value) return []
    return threads.value[selectedUser.value] ?? []
  })

  const filteredUsers = computed(() => {
    return (search: string) => {
      const q = search.trim().toLowerCase()
      return onlineUsers.value.filter(u => !q || u.toLowerCase().includes(q))
    }
  })

  function setOnlineUsers(users: string[]) {
    onlineUsers.value = users
  }

  function addMessage(peer: string, message: Message) {
    if (!threads.value[peer]) {
      threads.value[peer] = []
    }
    threads.value[peer].push(message)
  }

  function selectUser(user: string) {
    selectedUser.value = user
    if (!threads.value[user]) {
      threads.value[user] = []
    }
  }

  function setConnected(connected: boolean) {
    isConnected.value = connected
  }

  function reset() {
    onlineUsers.value = []
    threads.value = {}
    selectedUser.value = null
    isConnected.value = false
  }

  return {
    onlineUsers,
    threads,
    selectedUser,
    isConnected,
    currentThread,
    filteredUsers,
    setOnlineUsers,
    addMessage,
    selectUser,
    setConnected,
    reset,
  }
})