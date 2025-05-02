// src/hooks/useComputers.ts

import { useState, useEffect } from "react";
import { getComputersByRoom, updateComputerStatus as updateStatus, addProgramToComputer as addProgram, removeProgramFromComputer, batchInstallProgram, batchRemoveProgram, createComputer } from "@/services/computersService";
import { getRooms } from "@/services/roomsService";
import type { Computer, Program, Room } from "@/types/computer";
import { toast } from "sonner";

export function useComputers() {
  const [computers, setComputers] = useState<Computer[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedComputer, setSelectedComputer] = useState<Computer | null>(null)
  const [newProgram, setNewProgram] = useState({ name: "", version: "" })
  const [addProgramDialogOpen, setAddProgramDialogOpen] = useState(false)
  const [addingProgram, setAddingProgram] = useState(false)

  // Estados para operaciones por lotes
  const [batchMode, setBatchMode] = useState<"none" | "install" | "uninstall">("none")
  const [selectedComputerIds, setSelectedComputerIds] = useState<number[]>([])
  const [batchProgramDialogOpen, setBatchProgramDialogOpen] = useState(false)
  const [batchProgram, setBatchProgram] = useState({ name: "", version: "" })
  const [batchUninstallDialogOpen, setBatchUninstallDialogOpen] = useState(false)
  const [programToUninstall, setProgramToUninstall] = useState<number>(-1)
  const [processingBatch, setProcessingBatch] = useState(false)

  // Estado para el filtro de software
  const [filterProgram, setFilterProgram] = useState<Program | null>(null)

  // Estado para actualización del estado de computadora
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Obtener salas desde la API
  useEffect(() => {
    async function fetchRooms() {
      try {
        const response = await getRooms()
        setRooms(response)

        // Establecer la primera sala como seleccionada por defecto
        if (response.length > 0 && !selectedRoomId) {
          setSelectedRoomId(response[0].id)
        }
      } catch (error) {
        console.error("Error al cargar las salas:", error)
        toast.error("Error al cargar las salas. Por favor, inténtelo de nuevo.")
      }
    }

    fetchRooms()
  }, [selectedRoomId])

  // Obtener computadoras desde la API
  useEffect(() => {
    async function fetchComputers() {
      try {
        setLoading(true)

        if (!selectedRoomId) return

        const response = await getComputersByRoom(selectedRoomId)

        setComputers(response)
      } catch (error) {
        console.error("Error al cargar las computadoras:", error)
        toast.error("Error al cargar las computadoras. Por favor, inténtelo de nuevo.")
      } finally {
        setLoading(false)
      }
    }

    if (selectedRoomId) {
      fetchComputers()
    }
  }, [selectedRoomId])

  const handleRoomChange = (roomId: number) => {
    setSelectedRoomId(roomId)
    // Reiniciar el modo por lotes al cambiar de sala
    setBatchMode("none")
    setSelectedComputerIds([])
    // Limpiar el filtro de programa al cambiar de sala
    setFilterProgram(null)
  }

  const handleComputerClick = (computer: Computer) => {
    if (batchMode !== "none") {
      // En modo por lotes, al hacer clic se seleccionan/deseleccionan computadoras
      if (selectedComputerIds.includes(computer.id)) {
        setSelectedComputerIds(selectedComputerIds.filter((id) => id !== computer.id))
      } else {
        setSelectedComputerIds([...selectedComputerIds, computer.id])
      }
    } else {
      // Modo normal, mostrar detalles de la computadora
      setSelectedComputer(computer)
    }
  }

  const closeDialog = () => {
    setSelectedComputer(null)
  }

  const openAddProgramDialog = () => {
    setAddProgramDialogOpen(true)
  }

  const addComputer = async (computerName: string, computerStatus: string, computerRoomId: number) => {
    try {
      setLoading(true)

      const response = await createComputer(computerName, computerStatus, computerRoomId)

      if (!response.success) {
        throw new Error("Error al añadir la computadora")
      }
      
      // Actualizar el estado de las computadoras
      setComputers((computers) => [...computers, response.data])

      toast("Computadora añadida")
      return response
    } catch (error) {
      console.error("Error al añadir la computadora:", error)
      toast("Error al añadir la computadora. Por favor, inténtelo de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  // Actualizar el estado de una computadora
  const updateComputerStatus = async (computerId: number, newStatus: "Activo" | "Mantenimiento" | "Desconectado") => {
    try {
      setUpdatingStatus(true)

      await updateStatus(computerId, newStatus)

      // Actualizar el estado de las computadoras
      setComputers(
        computers.map((computer) => {
          if (computer.id === computerId) {
            return {
              ...computer,
              status: newStatus,
            }
          }
          return computer
        }),
      )

      // Actualizar la referencia de la computadora seleccionada
      if (selectedComputer && selectedComputer.id === computerId) {
        setSelectedComputer({
          ...selectedComputer,
          status: newStatus,
        })
      }
      toast(`El estado de la Computadora ${computerId} ha sido actualizado a ${newStatus}`)
    } catch (error) {
      console.error("Error al actualizar el estado:", error)
      toast("Error al actualizar el estado de la computadora. Por favor, inténtelo de nuevo.")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const addProgramToComputer = async () => {
    if (selectedComputer && newProgram.name && newProgram.version) {
      try {
        setAddingProgram(true)

        const response = await addProgram(selectedComputer.id, newProgram.name, newProgram.version)

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (computer.id === selectedComputer.id) {
              // Comprobar si el programa ya existe
              const programExists = computer.programs?.some((p) => p.name === newProgram.name)
              if (programExists) {
                // Actualizar versión si el programa existe
                return {
                  ...computer,
                  programs: computer.programs?.map((p) =>
                    p.name === newProgram.name ? { ...p, version: newProgram.version } : p,
                  ),
                }
              } else {
                // Añadir nuevo programa
                const newProgramsArray = computer.programs ? [...computer.programs, { id: response.id, name: newProgram.name, version: newProgram.version }] : [{ id: response.id, name: newProgram.name, version: newProgram.version }]

                return {
                  ...computer,
                  programs: newProgramsArray,
                }
              }
            }
            return computer
          }),
        )

        // Actualizar la referencia de la computadora seleccionada
        const updatedComputer = computers.find((c) => c.id === selectedComputer.id)
        if (updatedComputer) {
          setSelectedComputer({
            ...updatedComputer,
            programs: [...updatedComputer.programs, response],
          })
        }

        setNewProgram({ name: "", version: "" })
        setAddProgramDialogOpen(false)

        toast(`Se ha añadido correctamente ${response.name} a la Computadora ${selectedComputer.id}`)
      } catch (error) {
        console.error("Error al añadir el programa:", error)
        toast(`Error al añadir el programa. Por favor, inténtelo de nuevo.`)
      } finally {
        setAddingProgram(false)
      }
    }
  }

  const removeProgram = async (programId: number) => {
    if (selectedComputer) {
      try {
        const response = await removeProgramFromComputer(selectedComputer.id, programId)

        if (!response.success) {
          throw new Error("Error al eliminar el programa")
        }

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (computer.id === selectedComputer.id) {
              return {
                ...computer,
                programs: computer.programs.filter((p) => p.id !== programId),
              }
            }
            return computer
          }),
        )

        // Actualizar la referencia de la computadora seleccionada
        const updatedComputer = computers.find((c) => c.id === selectedComputer.id)
        if (updatedComputer) {
          setSelectedComputer({
            ...updatedComputer,
            programs: updatedComputer.programs.filter((p) => p.id !== programId),
          })
        }

        toast(`Se ha eliminado correctamente el programa de la Computadora ${selectedComputer.id}`)
      } catch (error) {
        console.error("Error al eliminar el programa:", error)
        toast(`Error al eliminar el programa. Por favor, inténtelo de nuevo.`)
      }
    }
  }

  // Iniciar modo de instalación por lotes
  const startBatchInstall = () => {
    setBatchMode("install")
    setSelectedComputerIds([])
  }

  // Iniciar modo de desinstalación por lotes
  const startBatchUninstall = () => {
    setBatchMode("uninstall")
    setSelectedComputerIds([])
  }

  // Cancelar operación por lotes
  const cancelBatchOperation = () => {
    setBatchMode("none")
    setSelectedComputerIds([])
  }

  // Seleccionar todas las computadoras activas
  const selectAllActiveComputers = () => {
    const activeComputerIds = computers
      .filter((computer) => computer.status === "Activo")
      .map((computer) => computer.id)

    if (selectedComputerIds.length === activeComputerIds.length) {
      // Si todas las computadoras activas ya están seleccionadas, deseleccionar todas
      setSelectedComputerIds([])
    } else {
      // Seleccionar todas las computadoras activas
      setSelectedComputerIds(activeComputerIds)
    }
  }

  // Proceder al diálogo de programa por lotes
  const proceedToBatchProgram = () => {
    if (batchMode === "install") {
      setBatchProgram({ name: "", version: "" })
      setBatchProgramDialogOpen(true)
    } else if (batchMode === "uninstall") {
      setBatchUninstallDialogOpen(true)
    }
  }

  // Ejecutar instalación por lotes
  const executeBatchInstall = async () => {
    if (batchProgram.name && batchProgram.version && selectedComputerIds.length > 0) {
      try {
        setProcessingBatch(true)

        const response = await batchInstallProgram(selectedComputerIds, batchProgram.name, batchProgram.version)

        if (!response.success) {
          throw new Error("Error en la instalación por lotes")
        }

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (selectedComputerIds.includes(computer.id)) {
              // Comprobar si el programa ya existe
              const programExists = computer.programs.some((p) => p.name === batchProgram.name)
              if (programExists) {
                // Actualizar versión si el programa existe
                return {
                  ...computer,
                  programs: computer.programs.map((p) =>
                    p.name === batchProgram.name ? { ...p, version: batchProgram.version } : p,
                  ),
                }
              } else {
                // Añadir nuevo programa
                const newProgramsArray = computer.programs ? [...computer.programs, { id: response.programId, name: batchProgram.name, version: batchProgram.version }] : [{ id: response.programId, name: batchProgram.name, version: batchProgram.version }]

                return {
                  ...computer,
                  programs: newProgramsArray,
                }
              }
            }
            return computer
          }),
        )

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (selectedComputerIds.includes(computer.id)) {
              // Comprobar si el programa ya existe
              const programExists = computer.programs.some((p) => p.name === batchProgram.name)
              if (programExists) {
                // Actualizar versión si el programa existe
                return {
                  ...computer,
                  programs: computer.programs.map((p) =>
                    p.name === batchProgram.name ? { ...p, version: batchProgram.version } : p,
                  ),
                }
              } else {
                // Añadir nuevo programa
                return {
                  ...computer,
                  programs: [
                    ...computer.programs,
                    {
                      id: response.programId,
                      name: batchProgram.name,
                      version: batchProgram.version,
                    },
                  ],
                }
              }
            }
            return computer
          }),
        )

        setBatchProgramDialogOpen(false)
        setBatchMode("none")
        setSelectedComputerIds([])

        toast(`Se ha instalado correctamente ${batchProgram.name} en ${response.installedCount} computadoras`)
      } catch (error) {
        console.error("Error en la instalación por lotes:", error)
        toast(`Error en la instalación por lotes. Por favor, inténtelo de nuevo.`)
      } finally {
        setProcessingBatch(false)
      }
    }
  }

  // Ejecutar desinstalación por lotes
  const executeBatchUninstall = async () => {
    if (programToUninstall && selectedComputerIds.length > 0) {
      try {
        setProcessingBatch(true)

        const response = await batchRemoveProgram(selectedComputerIds, programToUninstall)

        if (!response.success) {
          throw new Error("Error en la desinstalación por lotes")
        }

        const result = response

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (selectedComputerIds.includes(computer.id)) {
              return {
                ...computer,
                programs: computer.programs.filter((p) => p.id !== programToUninstall),
              }
            }
            return computer
          }),
        )

        setBatchUninstallDialogOpen(false)
        setBatchMode("none")
        setSelectedComputerIds([])

        toast(`Se ha desinstalado correctamente ${programToUninstall} de ${result.uninstalledCount} computadoras`)
      } catch (error) {
        console.error("Error en la desinstalación por lotes:", error)
        toast(`Error en la desinstalación por lotes. Por favor, inténtelo de nuevo.`)
      } finally {
        setProcessingBatch(false)
      }
    }
  }

  // Obtener todos los programas únicos instalados en las computadoras seleccionadas
  const getUniquePrograms = () => {
    const uniquePrograms = new Set<Program>()

    selectedComputerIds.forEach((id) => {
      const computer = computers.find((c) => c.id === id)
      if (computer) {
        computer.programs.forEach((program) => {
          const found = Array.from(uniquePrograms).find((p) => p.id === program.id)
          if (!found) {
            uniquePrograms.add(program)
          }
        })
      }
    })

    // Return the unique programs sorted by name
    return Array.from(uniquePrograms).sort((a, b) => a.name.localeCompare(b.name))
  }

  // Obtener todos los programas únicos instalados en todas las computadoras
  const getAllUniquePrograms = () => {
    const uniquePrograms = new Set<Program>()

    computers.forEach((computer) => {
      computer.programs.forEach((program) => {
        const found = Array.from(uniquePrograms).find((p) => p.id === program.id)
        if (!found) {
          uniquePrograms.add(program)
        }
      })
    })

    // Return the unique programs sorted by name
    return Array.from(uniquePrograms).sort((a, b) => a.name.localeCompare(b.name))
  }

  // Obtener el color de estado para el cuadrado de la computadora
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Activo":
        return "bg-green-100 border-green-400"
      case "Mantenimiento":
        return "bg-yellow-100 border-yellow-400"
      case "Desconectado":
        return "bg-red-100 border-red-400"
      default:
        return "bg-gray-100 border-gray-400"
    }
  }

  // Verificar si una computadora tiene el programa filtrado
  const hasFilteredProgram = (computer: Computer) => {
    if (!filterProgram) return false
    return computer.programs.some((program) => program.id === filterProgram.id)
  }

  // Obtener el nombre de la sala seleccionada
  const getSelectedRoomName = () => {
    if (!selectedRoomId) return "Seleccionar Sala"
    const room = rooms.find((r) => r.id === selectedRoomId)
    return room ? room.name : "Seleccionar Sala"
  }

  // Contar computadoras activas
  const countActiveComputers = () => {
    return computers.filter((computer) => computer.status === "Activo").length
  }

  // Contar computadoras con el programa filtrado
  const countComputersWithFilteredProgram = () => {
    if (!filterProgram) return 0
    return computers.filter((computer) => computer.programs.some((program) => program.id === filterProgram.id)).length
  }

  // Limpiar el filtro de programa
  const clearProgramFilter = () => {
    setFilterProgram(null)
  }

  return {
    // Estado
    computers,
    rooms,
    selectedRoomId,
    loading,
    selectedComputer,
    newProgram,
    addProgramDialogOpen,
    addingProgram,
    batchMode,
    selectedComputerIds,
    batchProgramDialogOpen,
    batchProgram,
    batchUninstallDialogOpen,
    programToUninstall,
    processingBatch,
    filterProgram,
    updatingStatus,
    
    // Manejadores de state
    setNewProgram,
    setAddProgramDialogOpen,
    setBatchProgramDialogOpen,
    setBatchProgram,
    setBatchUninstallDialogOpen,
    setProgramToUninstall,
    setFilterProgram,
    
    // Funciones
    addComputer,
    handleRoomChange,
    handleComputerClick,
    closeDialog,
    openAddProgramDialog,
    updateComputerStatus,
    addProgramToComputer,
    removeProgram,
    startBatchInstall,
    startBatchUninstall,
    cancelBatchOperation,
    selectAllActiveComputers,
    proceedToBatchProgram,
    executeBatchInstall,
    executeBatchUninstall,
    getUniquePrograms,
    getAllUniquePrograms,
    getStatusColor,
    hasFilteredProgram,
    getSelectedRoomName,
    countActiveComputers,
    countComputersWithFilteredProgram,
    clearProgramFilter
  }
}