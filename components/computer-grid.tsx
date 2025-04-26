"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trash2, Plus, Monitor, Check, X, Download, Upload, Loader2, Search, FilterX } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Computer, Room } from "@/types/computer"
import { useToast } from "@/hooks/use-toast"

// Función para mapear estados de inglés a español
function mapStatusToSpanish(status: string): string {
  if (status === "Active") return "Activo"
  if (status === "Maintenance") return "Mantenimiento"
  if (status === "Offline") return "Desconectado"
  return status
}

export function ComputerGrid() {
  const [computers, setComputers] = useState<Computer[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedComputer, setSelectedComputer] = useState<Computer | null>(null)
  const [newProgram, setNewProgram] = useState({ name: "", version: "" })
  const [addProgramDialogOpen, setAddProgramDialogOpen] = useState(false)
  const [addingProgram, setAddingProgram] = useState(false)

  // Estados para operaciones por lotes
  const [batchMode, setBatchMode] = useState<"none" | "install" | "uninstall">("none")
  const [selectedComputerIds, setSelectedComputerIds] = useState<string[]>([])
  const [batchProgramDialogOpen, setBatchProgramDialogOpen] = useState(false)
  const [batchProgram, setBatchProgram] = useState({ name: "", version: "" })
  const [batchUninstallDialogOpen, setBatchUninstallDialogOpen] = useState(false)
  const [programToUninstall, setProgramToUninstall] = useState<string>("")
  const [processingBatch, setProcessingBatch] = useState(false)

  // Nuevo estado para el filtro de software
  const [filterProgram, setFilterProgram] = useState<string | null>(null)

  const { toast } = useToast()

  // Añadir el estado para controlar la actualización del estado de la computadora
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Obtener salas desde la API
  useEffect(() => {
    async function fetchRooms() {
      try {
        const response = await fetch("/api/rooms")

        if (!response.ok) {
          throw new Error("Error al cargar las salas")
        }

        const data = await response.json()
        setRooms(data)

        // Establecer la primera sala como seleccionada por defecto
        if (data.length > 0 && !selectedRoomId) {
          setSelectedRoomId(data[0].id.toString())
        }
      } catch (error) {
        console.error("Error al cargar las salas:", error)
        toast({
          title: "Error",
          description: "Error al cargar las salas. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
      }
    }

    fetchRooms()
  }, [toast, selectedRoomId])

  // Obtener computadoras desde la API
  useEffect(() => {
    async function fetchComputers() {
      try {
        setLoading(true)

        const url = selectedRoomId ? `/api/computers?roomId=${selectedRoomId}` : "/api/computers"

        const response = await fetch(url)

        if (!response.ok) {
          throw new Error("Error al cargar las computadoras")
        }

        const data = await response.json()

        // Mapear los estados de inglés a español si es necesario
        const mappedData = data.map((computer: Computer) => ({
          ...computer,
          status: mapStatusToSpanish(computer.status),
        }))

        setComputers(mappedData)
      } catch (error) {
        console.error("Error al cargar las computadoras:", error)
        toast({
          title: "Error",
          description: "Error al cargar las computadoras. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    if (selectedRoomId) {
      fetchComputers()
    }
  }, [toast, selectedRoomId])

  const handleRoomChange = (roomId: string) => {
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

  // Añadir la función para actualizar el estado de una computadora
  const updateComputerStatus = async (computerId: string, newStatus: string) => {
    try {
      setUpdatingStatus(true)

      const response = await fetch(`/api/computers/${computerId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      })

      if (!response.ok) {
        throw new Error("Error al actualizar el estado de la computadora")
      }

      const updatedComputer = await response.json()

      // Actualizar el estado de las computadoras
      setComputers(
        computers.map((computer) => {
          if (computer.id === computerId) {
            return {
              ...computer,
              status: updatedComputer.status,
            }
          }
          return computer
        }),
      )

      // Actualizar la referencia de la computadora seleccionada
      if (selectedComputer && selectedComputer.id === computerId) {
        setSelectedComputer({
          ...selectedComputer,
          status: updatedComputer.status,
        })
      }

      toast({
        title: "Estado Actualizado",
        description: `El estado de la Computadora ${computerId} ha sido actualizado a ${updatedComputer.status}`,
      })
    } catch (error) {
      console.error("Error al actualizar el estado:", error)
      toast({
        title: "Error",
        description: "Error al actualizar el estado de la computadora. Por favor, inténtelo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setUpdatingStatus(false)
    }
  }

  const addProgramToComputer = async () => {
    if (selectedComputer && newProgram.name && newProgram.version) {
      try {
        setAddingProgram(true)

        const response = await fetch(`/api/computers/${selectedComputer.id}/programs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newProgram.name,
            version: newProgram.version,
          }),
        })

        if (!response.ok) {
          throw new Error("Error al añadir el programa")
        }

        const addedProgram = await response.json()

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (computer.id === selectedComputer.id) {
              // Comprobar si el programa ya existe
              const programExists = computer.programs.some((p) => p.name === newProgram.name)
              if (programExists) {
                // Actualizar versión si el programa existe
                return {
                  ...computer,
                  programs: computer.programs.map((p) =>
                    p.name === newProgram.name ? { ...p, version: newProgram.version } : p,
                  ),
                }
              } else {
                // Añadir nuevo programa
                return {
                  ...computer,
                  programs: [...computer.programs, addedProgram],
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
            programs: [...updatedComputer.programs, addedProgram],
          })
        }

        setNewProgram({ name: "", version: "" })
        setAddProgramDialogOpen(false)

        toast({
          title: "Programa Añadido",
          description: `Se ha añadido correctamente ${addedProgram.name} a la Computadora ${selectedComputer.id}`,
        })
      } catch (error) {
        console.error("Error al añadir el programa:", error)
        toast({
          title: "Error",
          description: "Error al añadir el programa. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
      } finally {
        setAddingProgram(false)
      }
    }
  }

  const removeProgram = async (programId: string) => {
    if (selectedComputer) {
      try {
        const response = await fetch(`/api/computers/${selectedComputer.id}/programs?programId=${programId}`, {
          method: "DELETE",
        })

        if (!response.ok) {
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

        toast({
          title: "Programa Eliminado",
          description: `Se ha eliminado correctamente el programa de la Computadora ${selectedComputer.id}`,
        })
      } catch (error) {
        console.error("Error al eliminar el programa:", error)
        toast({
          title: "Error",
          description: "Error al eliminar el programa. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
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

  // Añadir la función para seleccionar todas las computadoras activas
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

        const response = await fetch("/api/computers/batch/programs", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            computerIds: selectedComputerIds,
            name: batchProgram.name,
            version: batchProgram.version,
          }),
        })

        if (!response.ok) {
          throw new Error("Error en la instalación por lotes")
        }

        const result = await response.json()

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
                      id: result.programId,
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

        toast({
          title: "Instalación por Lotes Completada",
          description: `Se ha instalado correctamente ${batchProgram.name} en ${result.installedCount} computadoras`,
        })
      } catch (error) {
        console.error("Error en la instalación por lotes:", error)
        toast({
          title: "Error",
          description: "Error en la instalación por lotes. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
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

        const response = await fetch("/api/computers/batch/programs", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            computerIds: selectedComputerIds,
            programName: programToUninstall,
          }),
        })

        if (!response.ok) {
          throw new Error("Error en la desinstalación por lotes")
        }

        const result = await response.json()

        // Actualizar el estado de las computadoras
        setComputers(
          computers.map((computer) => {
            if (selectedComputerIds.includes(computer.id)) {
              return {
                ...computer,
                programs: computer.programs.filter((p) => p.name !== programToUninstall),
              }
            }
            return computer
          }),
        )

        setBatchUninstallDialogOpen(false)
        setBatchMode("none")
        setSelectedComputerIds([])

        toast({
          title: "Desinstalación por Lotes Completada",
          description: `Se ha desinstalado correctamente ${programToUninstall} de ${result.uninstalledCount} computadoras`,
        })
      } catch (error) {
        console.error("Error en la desinstalación por lotes:", error)
        toast({
          title: "Error",
          description: "Error en la desinstalación por lotes. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
      } finally {
        setProcessingBatch(false)
      }
    }
  }

  // Obtener todos los programas únicos instalados en las computadoras seleccionadas
  const getUniquePrograms = () => {
    const uniquePrograms = new Set<string>()

    selectedComputerIds.forEach((id) => {
      const computer = computers.find((c) => c.id === id)
      if (computer) {
        computer.programs.forEach((program) => {
          uniquePrograms.add(program.name)
        })
      }
    })

    return Array.from(uniquePrograms).sort()
  }

  // Nueva función: Obtener todos los programas únicos instalados en todas las computadoras
  const getAllUniquePrograms = () => {
    const uniquePrograms = new Set<string>()

    computers.forEach((computer) => {
      computer.programs.forEach((program) => {
        uniquePrograms.add(program.name)
      })
    })

    return Array.from(uniquePrograms).sort()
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
    return computer.programs.some((program) => program.name === filterProgram)
  }

  // Obtener el nombre de la sala seleccionada
  const getSelectedRoomName = () => {
    if (!selectedRoomId) return "Seleccionar Sala"
    const room = rooms.find((r) => r.id.toString() === selectedRoomId)
    return room ? room.name : "Seleccionar Sala"
  }

  // Añadir función para contar computadoras activas
  const countActiveComputers = () => {
    return computers.filter((computer) => computer.status === "Activo").length
  }

  // Añadir función para contar computadoras con el programa filtrado
  const countComputersWithFilteredProgram = () => {
    if (!filterProgram) return 0
    return computers.filter((computer) => computer.programs.some((program) => program.name === filterProgram)).length
  }

  // Limpiar el filtro de programa
  const clearProgramFilter = () => {
    setFilterProgram(null)
  }

  return (
    <div className="space-y-6">
      {/* Selector de Sala - Siempre visible */}
      <div className="flex flex-col items-start space-y-2 lg:flex-row lg:items-center lg:space-x-4 lg:space-y-0">
        <Label htmlFor="room-select" className="text-base font-medium">
          Seleccionar Sala:
        </Label>
        <Select value={selectedRoomId || ""} onValueChange={handleRoomChange}>
          <SelectTrigger id="room-select" className="w-full lg:w-[200px]">
            <SelectValue placeholder="Seleccionar sala" />
          </SelectTrigger>
          <SelectContent>
            {rooms.map((room) => (
              <SelectItem key={room.id} value={room.id.toString()}>
                {room.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedRoomId ? (
        <>
          <div className="flex flex-col lg:flex-row items-center lg:justify-between lg:mb-4 w-full gap-2">
            <div className="text-center lg:text-left">
              <h2 className="text-xl font-semibold">Laboratorio {getSelectedRoomName()}</h2>
              {/* Modificar la sección de información de la sala para mostrar computadoras activas */}
              <p className="text-muted-foreground">
                {computers.length} computadoras ({countActiveComputers()} activas)
                {filterProgram && (
                  <span className="ml-2">
                    • {countComputersWithFilteredProgram()} con {filterProgram}
                  </span>
                )}
              </p>
            </div>

            {batchMode === "none" ? (
              <div className="flex flex-col items-center gap-2 lg:flex-row w-full lg:w-auto">
                <div className="flex flex-col gap-2 lg:flex-row">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 border border-green-400 rounded"></div>
                    <span className="text-sm">Activo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-100 border border-yellow-400 rounded"></div>
                    <span className="text-sm">Mantenimiento</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-100 border border-red-400 rounded"></div>
                    <span className="text-sm">Desconectado</span>
                  </div>
                </div>
                <Button variant="outline" onClick={startBatchInstall} className="w-full lg:w-auto lg:ml-4">
                  <Download className="h-4 w-4 mr-2" /> Instalación por Lotes
                </Button>
                <Button variant="outline" onClick={startBatchUninstall} className="w-full lg:w-auto">
                  <Upload className="h-4 w-4 mr-2" /> Desinstalación por Lotes
                </Button>
              </div>
            ) : (
              /* Modificar la sección de modo por lotes para incluir el botón de seleccionar todo */
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">
                  {batchMode === "install" ? "Modo Instalación por Lotes" : "Modo Desinstalación por Lotes"}:{" "}
                  {selectedComputerIds.length} de {countActiveComputers()} computadoras seleccionadas
                </span>
                <Button variant="outline" onClick={selectAllActiveComputers}>
                  {selectedComputerIds.length === countActiveComputers() ? "Deseleccionar Todo" : "Seleccionar Todo"}
                </Button>
                <Button variant="default" onClick={proceedToBatchProgram} disabled={selectedComputerIds.length === 0}>
                  <Check className="h-4 w-4 mr-2" /> Siguiente
                </Button>
                <Button variant="outline" onClick={cancelBatchOperation}>
                  <X className="h-4 w-4 mr-2" /> Cancelar
                </Button>
              </div>
            )}
          </div>

          {/* Filtro de programa - Nuevo componente */}
          {batchMode === "none" && computers.length > 0 && (
            <div className="flex items-center space-x-4 mb-4 p-3 bg-muted/30 rounded-md">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="program-filter" className="text-sm font-medium">
                Filtrar por programa:
              </Label>
              <Select value={filterProgram || ""} onValueChange={setFilterProgram}>
                <SelectTrigger id="program-filter" className="w-[250px]">
                  <SelectValue placeholder="Seleccionar programa" />
                </SelectTrigger>
                <SelectContent>
                  {getAllUniquePrograms().map((program) => (
                    <SelectItem key={program} value={program}>
                      {program}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filterProgram && (
                <Button variant="ghost" size="sm" onClick={clearProgramFilter} className="h-8 px-2">
                  <FilterX className="h-4 w-4 mr-1" /> Limpiar filtro
                </Button>
              )}
              {filterProgram && (
                <div className="flex items-center ml-2">
                  <div className="w-4 h-4 bg-blue-200 border border-blue-500 rounded mr-2"></div>
                  <span className="text-sm">Computadoras con {filterProgram}</span>
                </div>
              )}
            </div>
          )}

          {/* Cuadrícula de Computadoras - Solo esta parte muestra el indicador de carga */}
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-muted/20 rounded-lg border border-dashed">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-muted-foreground">Cargando computadoras...</p>
            </div>
          ) : (
            <div className="grid grid-cols-10 gap-2 md:gap-4">
              {computers.map((computer) => {
                const isSelected = selectedComputerIds.includes(computer.id)
                const hasProgram = hasFilteredProgram(computer)
                return (
                  <button
                    key={computer.id}
                    className={`aspect-square flex items-center justify-center border-2 rounded-md p-2 md:p-4 transition-all hover:shadow-md 
                      ${getStatusColor(computer.status)}
                      ${isSelected ? "ring-2 ring-offset-2 ring-primary" : ""}
                      ${batchMode !== "none" && computer.status !== "Activo" ? "opacity-50 cursor-not-allowed" : ""}
                      ${filterProgram && hasProgram ? "ring-2 ring-blue-500 bg-blue-50" : ""}
                      ${filterProgram && !hasProgram ? "opacity-40" : ""}
                    `}
                    onClick={() =>
                      computer.status === "Activo" || batchMode === "none" ? handleComputerClick(computer) : null
                    }
                    disabled={batchMode !== "none" && computer.status !== "Activo"}
                  >
                    <span className="font-bold text-sm md:text-lg">{computer.id}</span>
                    {isSelected && (
                      <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full w-4 h-4 flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                    {filterProgram && hasProgram && (
                      <div className="absolute bottom-1 right-1 bg-blue-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[400px] bg-muted/20 rounded-lg border border-dashed">
          <p className="text-muted-foreground">Por favor, seleccione una sala para ver las computadoras</p>
        </div>
      )}

      {/* Diálogo de Detalles de la Computadora */}
      <Dialog open={selectedComputer !== null} onOpenChange={(open) => !open && closeDialog()}>
        {selectedComputer && (
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                Computadora {selectedComputer.id}
              </DialogTitle>
              {/* Modificar el diálogo de detalles de la computadora para incluir el selector de estado */}
              <DialogDescription>
                <div className="flex flex-col gap-2 mt-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        selectedComputer.status === "Activo"
                          ? "default"
                          : selectedComputer.status === "Mantenimiento"
                            ? "outline"
                            : "destructive"
                      }
                    >
                      {selectedComputer.status}
                    </Badge>
                    <span className="text-muted-foreground">{selectedComputer.location}</span>
                  </div>

                  {/* Selector de Estado */}
                  <div className="flex items-center gap-2 mt-2">
                    <Label htmlFor="computer-status" className="text-sm">
                      Cambiar Estado:
                    </Label>
                    <Select
                      value={selectedComputer.status}
                      onValueChange={(value) => updateComputerStatus(selectedComputer.id, value)}
                      disabled={updatingStatus}
                    >
                      <SelectTrigger id="computer-status" className="h-8 w-[140px]">
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Activo">Activo</SelectItem>
                        <SelectItem value="Mantenimiento">Mantenimiento</SelectItem>
                        <SelectItem value="Desconectado">Desconectado</SelectItem>
                      </SelectContent>
                    </Select>
                    {updatingStatus && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                  </div>
                </div>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium">Programas Instalados</h3>
                {/* Modificar los botones de añadir y eliminar programas para desactivarlos cuando la computadora no está activa */}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-2"
                  onClick={openAddProgramDialog}
                  disabled={selectedComputer.status !== "Activo"}
                >
                  <Plus className="h-4 w-4 mr-1" /> Añadir Programa
                </Button>
              </div>

              <ScrollArea className="h-[200px] rounded-md border p-2">
                {selectedComputer.programs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No hay programas instalados</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedComputer.programs.map((program) => (
                      <li
                        key={program.id}
                        className="flex justify-between items-center p-2 text-sm rounded-md hover:bg-muted"
                      >
                        <div>
                          <span className="font-medium">{program.name}</span>
                          <span className="text-xs text-muted-foreground ml-2">v{program.version}</span>
                        </div>
                        {/* Modificar los botones de añadir y eliminar programas para desactivarlos cuando la computadora no está activa */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeProgram(program.id)}
                          disabled={selectedComputer.status !== "Activo"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </ScrollArea>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Diálogo de Añadir Programa */}
      <Dialog open={addProgramDialogOpen} onOpenChange={setAddProgramDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Añadir Programa a la Computadora {selectedComputer?.id}</DialogTitle>
            <DialogDescription>Introduzca los detalles del programa que desea instalar.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="program-name" className="text-right">
                Nombre
              </Label>
              <Input
                id="program-name"
                value={newProgram.name}
                onChange={(e) => setNewProgram({ ...newProgram, name: e.target.value })}
                className="col-span-3"
                placeholder="ej. Adobe Photoshop"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="program-version" className="text-right">
                Versión
              </Label>
              <Input
                id="program-version"
                value={newProgram.version}
                onChange={(e) => setNewProgram({ ...newProgram, version: e.target.value })}
                className="col-span-3"
                placeholder="ej. 23.5.0"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddProgramDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={addProgramToComputer} disabled={addingProgram}>
              {addingProgram ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Añadiendo...
                </>
              ) : (
                "Añadir Programa"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Instalación por Lotes */}
      <Dialog open={batchProgramDialogOpen} onOpenChange={setBatchProgramDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Instalación de Programa por Lotes</DialogTitle>
            <DialogDescription>
              Instalar un programa en {selectedComputerIds.length} computadoras seleccionadas
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="batch-program-name" className="text-right">
                Nombre
              </Label>
              <Input
                id="batch-program-name"
                value={batchProgram.name}
                onChange={(e) => setBatchProgram({ ...batchProgram, name: e.target.value })}
                className="col-span-3"
                placeholder="ej. Adobe Photoshop"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="batch-program-version" className="text-right">
                Versión
              </Label>
              <Input
                id="batch-program-version"
                value={batchProgram.version}
                onChange={(e) => setBatchProgram({ ...batchProgram, version: e.target.value })}
                className="col-span-3"
                placeholder="ej. 23.5.0"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBatchProgramDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={executeBatchInstall}
              disabled={!batchProgram.name || !batchProgram.version || processingBatch}
            >
              {processingBatch ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Instalando...
                </>
              ) : (
                `Instalar en ${selectedComputerIds.length} Computadoras`
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Desinstalación por Lotes */}
      <Dialog open={batchUninstallDialogOpen} onOpenChange={setBatchUninstallDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Desinstalación de Programa por Lotes</DialogTitle>
            <DialogDescription>
              Seleccione un programa para desinstalar de {selectedComputerIds.length} computadoras seleccionadas
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="mb-4">
              <Label className="text-sm font-medium mb-2 block">Seleccione el Programa a Desinstalar</Label>

              {getUniquePrograms().length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">
                  No hay programas instalados en las computadoras seleccionadas
                </p>
              ) : (
                <RadioGroup value={programToUninstall} onValueChange={setProgramToUninstall} className="space-y-2">
                  {getUniquePrograms().map((program) => (
                    <div key={program} className="flex items-center space-x-2">
                      <RadioGroupItem value={program} id={`program-${program}`} />
                      <Label htmlFor={`program-${program}`}>{program}</Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBatchUninstallDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={executeBatchUninstall}
              disabled={!programToUninstall || getUniquePrograms().length === 0 || processingBatch}
            >
              {processingBatch ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Desinstalando...
                </>
              ) : (
                "Desinstalar de las Computadoras Seleccionadas"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
