// src/hooks/use-computers.ts
import { useEffect } from 'react'
import { useComputerStore } from '@/store/computerStore'

export function useComputers() {
  const computerStore = useComputerStore()
  
  // Cargar las salas al iniciar
  useEffect(() => {
    if (computerStore.rooms.length === 0) {
      computerStore.fetchRooms()
    }
  }, [computerStore])

  // Simplemente devolvemos todos los métodos y propiedades del store
  return computerStore
}