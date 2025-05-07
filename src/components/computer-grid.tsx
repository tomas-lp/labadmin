import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trash2, Plus, Monitor, Check, X, Download, Upload, Loader2, Search, FilterX } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useComputers } from "@/hooks/use-computers"
import { useState } from "react"
import { AddComputerForm } from "./add-computer-form"

export function ComputerGrid() {
  const [addComputerDialogOpen, setAddComputerDialogOpen] = useState(false)
  const {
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
  } = useComputers();

  return (
    <div className='space-y-6'>
      {/* Selector de Sala - Siempre visible */}
      <div className='flex w-full flex-col items-center space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-x-4 lg:space-y-0'>
        <div className="w-full flex flex-col items-center space-y-2 lg:w-fit lg:flex-row lg:items-center lg:space-x-4 lg:space-y-0">
          <Label htmlFor='room-select' className='text-base font-medium'>
            Seleccionar Sala:
          </Label>
          <Select
            value={selectedRoomId?.toString() || ''}
            onValueChange={(value) => handleRoomChange(parseInt(value))}
          >
            <SelectTrigger id='room-select' className='w-full lg:w-[200px]'>
              <SelectValue placeholder='Seleccionar sala' />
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

        <Button className='w-full lg:w-auto' onClick={() => setAddComputerDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Añadir Computadora
        </Button>
      </div>

      {selectedRoomId ? (
        <>
          <div className='flex flex-col lg:flex-row items-center lg:justify-between lg:mb-4 w-full gap-2'>
            <div className='flex flex-col w-full lg:w-fit lg:flex-row items-center space-y-4 lg:space-y-0 lg:space-x-4'>
              {batchMode === 'none' && computers.length > 0 && (
                <>
                  <div className='flex space-x-4'>
                    <Search className='h-4 w-4 text-muted-foreground' />
                    <Label
                      htmlFor='program-filter'
                      className='text-sm font-medium'
                    >
                      Filtrar por programa:
                    </Label>
                  </div>
                  <Select
                    value={JSON.stringify(filterProgram) || ''}
                    onValueChange={(value) =>
                      setFilterProgram(JSON.parse(value))
                    }
                  >
                    <SelectTrigger
                      id='program-filter'
                      className='w-full lg:w-[250px]'
                    >
                      <SelectValue placeholder='Seleccionar programa' />
                    </SelectTrigger>
                    <SelectContent>
                      {getAllUniquePrograms().map((program) => (
                        <SelectItem
                          key={program.id}
                          value={JSON.stringify(program)}
                        >
                          {program.name} {program.version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {filterProgram && (
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={clearProgramFilter}
                      className='h-8 px-2'
                    >
                      <FilterX className='h-4 w-4 mr-1' /> Limpiar filtro
                    </Button>
                  )}
                </>
              )}
            </div>

            {batchMode === 'none' ? (
              <div className='flex flex-col items-center gap-2 lg:flex-row w-full lg:w-auto'>
                <Button
                  variant='outline'
                  onClick={startBatchInstall}
                  className='w-full lg:w-auto lg:ml-4'
                >
                  <Download className='h-4 w-4 mr-2' /> Instalación por Lotes
                </Button>
                <Button
                  variant='outline'
                  onClick={startBatchUninstall}
                  className='w-full lg:w-auto'
                >
                  <Upload className='h-4 w-4 mr-2' /> Desinstalación por Lotes
                </Button>
              </div>
            ) : (
              /* Modificar la sección de modo por lotes para incluir el botón de seleccionar todo */
              <div className='flex flex-col w-full lg:flex-row lg:w-auto items-center gap-4'>
                <span className='text-sm font-medium'>
                  {batchMode === 'install'
                    ? 'Modo Instalación por Lotes'
                    : 'Modo Desinstalación por Lotes'}
                  : {selectedComputerIds.length} de {countActiveComputers()}{' '}
                  computadoras seleccionadas
                </span>
                <Button
                  className='w-full lg:w-auto'
                  variant='outline'
                  onClick={selectAllActiveComputers}
                >
                  {selectedComputerIds.length === countActiveComputers()
                    ? 'Deseleccionar Todo'
                    : 'Seleccionar Todo'}
                </Button>
                <Button
                  className='w-full lg:w-auto'
                  variant='default'
                  onClick={proceedToBatchProgram}
                  disabled={selectedComputerIds.length === 0}
                >
                  <Check className='h-4 w-4 mr-2' /> Siguiente
                </Button>
                <Button
                  className='w-full lg:w-auto'
                  variant='outline'
                  onClick={cancelBatchOperation}
                >
                  <X className='h-4 w-4 mr-2' /> Cancelar
                </Button>
              </div>
            )}
          </div>

          {/* Filtro de programa - Nuevo componente */}

          {/* Cuadrícula de Computadoras - Solo esta parte muestra el indicador de carga */}
          {loading ? (
            <div className='flex flex-col items-center justify-center min-h-[400px] bg-muted/20 rounded-lg border border-dashed'>
              <Loader2 className='h-8 w-8 animate-spin text-primary' />
              <p className='mt-2 text-muted-foreground'>
                Cargando computadoras...
              </p>
            </div>
          ) : (
            <div className='w-full flex justify-center'>
              <div className='w-full flex flex-col items-center bg-muted/20 rounded-lg border p-8 gap-4'>
                <div className='text-center lg:text-left mb-2'>
                  <h2 className='text-xl text-center font-semibold'>
                    Laboratorio {getSelectedRoomName()}
                  </h2>

                  <p className=' text-center text-muted-foreground'>
                    {computers.length} computadoras ({countActiveComputers()}{' '}
                    activas)
                    {filterProgram && (
                      <span className='ml-2'>
                        • {countComputersWithFilteredProgram()} con{' '}
                        {filterProgram.name} {filterProgram.version}
                      </span>
                    )}
                  </p>
                </div>
                <div
                  className='grid gap-2'
                  style={{
                    maxWidth: '800px', // Set a maximum width for the grid
                    maxHeight: '800px', // Set a maximum height for the grid
                    gridTemplateRows: `repeat(${
                      rooms.find((room) => room.id === selectedRoomId)
                        ?.total_rows || 1
                    }, 1fr)`,
                    gridTemplateColumns: `repeat(${
                      rooms.find((room) => room.id === selectedRoomId)
                        ?.total_columns || 1
                    }, 1fr)`,
                  }}
                >
                  {Array.from({
                    length:
                      (rooms.find((room) => room.id === selectedRoomId)
                        ?.total_rows || 1) *
                      (rooms.find((room) => room.id === selectedRoomId)
                        ?.total_columns || 1),
                  }).map((_, index) => {
                    const row =
                      Math.floor(
                        index /
                          (rooms.find((room) => room.id === selectedRoomId)
                            ?.total_columns || 1)
                      ) + 1;
                    const column =
                      (index %
                        (rooms.find((room) => room.id === selectedRoomId)
                          ?.total_columns || 1)) +
                      1;
                    const computer = computers.find(
                      (comp) =>
                        comp.row_number === row && comp.column_number === column
                    );

                    if (computer) {
                      const isSelected = selectedComputerIds.includes(
                        computer.id
                      );
                      const hasProgram = hasFilteredProgram(computer);
                      return (
                        <button
                          key={computer.id}
                          className={`aspect-square flex items-center justify-center border-2 rounded-md p-2 md:p-6 transition-all hover:shadow-md 
                            ${getStatusColor(computer.status)}
                            ${
                              isSelected
                                ? 'ring-2 ring-offset-2 ring-primary'
                                : ''
                            }
                            ${
                              batchMode !== 'none' &&
                              computer.status !== 'Activo'
                                ? 'opacity-50 cursor-not-allowed'
                                : ''
                            }
                            ${
                              filterProgram && hasProgram
                                ? 'ring-2 ring-blue-500 bg-blue-50'
                                : ''
                            }
                            ${filterProgram && !hasProgram ? 'opacity-40' : ''}
                          `}
                          style={{
                            gridRow: computer.row_number,
                            gridColumn: computer.column_number,
                          }}
                          onClick={() =>
                            computer.status === 'Activo' || batchMode === 'none'
                              ? handleComputerClick(computer)
                              : null
                          }
                          disabled={
                            batchMode !== 'none' && computer.status !== 'Activo'
                          }
                        >
                          {/* <span className="font-bold text-sm md:text-lg">{computer.id}</span> */}
                          {isSelected && (
                            <div className='absolute bg-primary text-primary-foreground rounded-full w-4 h-4 flex items-center justify-center'>
                              <Check className='h-3 w-3' />
                            </div>
                          )}
                          {filterProgram && hasProgram && (
                            <div className='absolute bg-blue-500 text-white rounded-full w-4 h-4 flex items-center justify-center'>
                              <Check className='h-3 w-3' />
                            </div>
                          )}
                        </button>
                      );
                    } else {
                      return (
                        <div
                          key={`empty-${row}-${column}`}
                          className='aspect-square flex items-center justify-center border-2 border-gray-300 bg-gray-100 rounded-md'
                          style={{
                            gridRow: row,
                            gridColumn: column,
                          }}
                        ></div>
                      );
                    }
                  })}
                </div>
                <div className='flex flex-col gap-2 lg:flex-row'>
                  <div className='flex items-center gap-2'>
                    <div className='w-4 h-4 bg-green-100 border border-green-400 rounded'></div>
                    <span className='text-sm'>Activo</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='w-4 h-4 bg-red-100 border border-red-400 rounded'></div>
                    <span className='text-sm'>Desconectado</span>
                  </div>
                  {filterProgram && (
                    <div className='flex items-center'>
                      <div className='w-4 h-4 bg-blue-200 border border-blue-500 rounded mr-2'></div>
                      <span className='text-sm'>
                        Con {filterProgram.name}{' '}
                        {filterProgram.version}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className='flex flex-col items-center justify-center min-h-[400px] bg-muted/20 rounded-lg border border-dashed'>
          <p className='text-muted-foreground'>
            Por favor, seleccione una sala para ver las computadoras
          </p>
        </div>
      )}

      {/* Diálogo de Detalles de la Computadora */}
      <Dialog
        open={selectedComputer !== null}
        onOpenChange={(open) => !open && closeDialog()}
      >
        {selectedComputer && (
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle className='flex items-center gap-2'>
                <Monitor className='h-5 w-5' />
                Computadora {selectedComputer.id}
              </DialogTitle>
              {/* Modificar el diálogo de detalles de la computadora para incluir el selector de estado */}
              <DialogDescription>
                <div className='flex flex-col gap-2 mt-1'>
                  <div className='flex items-center gap-2'>
                    <Badge
                      variant={
                        selectedComputer.status === 'Activo'
                          ? 'default'
                          : 'destructive'
                      }
                    >
                      {selectedComputer.status}
                    </Badge>
                    <span className='text-muted-foreground'>
                      {selectedComputer.location}
                    </span>
                  </div>

                  {/* Selector de Estado */}
                  <div className='flex items-center gap-2 mt-2'>
                    <Label htmlFor='computer-status' className='text-sm'>
                      Cambiar Estado:
                    </Label>
                    <Select
                      value={selectedComputer.status}
                      onValueChange={(value) =>
                        updateComputerStatus(
                          selectedComputer.id,
                          value as 'Activo' | 'Desconectado'
                        )
                      }
                      disabled={updatingStatus}
                    >
                      <SelectTrigger
                        id='computer-status'
                        className='h-8 w-[140px]'
                      >
                        <SelectValue placeholder='Seleccionar estado' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='Activo'>Activo</SelectItem>
                        <SelectItem value='Desconectado'>
                          Desconectado
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {updatingStatus && (
                      <Loader2 className='h-4 w-4 animate-spin ml-2' />
                    )}
                  </div>
                </div>
              </DialogDescription>
            </DialogHeader>

            <div className='space-y-4'>
              <div className='flex justify-between items-center'>
                <h3 className='text-sm font-medium'>Programas Instalados</h3>
                {/* Modificar los botones de añadir y eliminar programas para desactivarlos cuando la computadora no está activa */}
                <Button
                  variant='outline'
                  size='sm'
                  className='h-8 px-2'
                  onClick={openAddProgramDialog}
                  disabled={selectedComputer.status !== 'Activo'}
                >
                  <Plus className='h-4 w-4 mr-1' /> Añadir Programa
                </Button>
              </div>

              <ScrollArea className='h-[200px] rounded-md border p-2'>
                {selectedComputer.programs.length === 0 ? (
                  <p className='text-sm text-muted-foreground text-center py-4'>
                    No hay programas instalados
                  </p>
                ) : (
                  <ul className='space-y-2'>
                    {selectedComputer.programs.map((program) => (
                      <li
                        key={program.id}
                        className='flex justify-between items-center p-2 text-sm rounded-md hover:bg-muted'
                      >
                        <div>
                          <span className='font-medium'>{program.name}</span>
                          <span className='text-xs text-muted-foreground ml-2'>
                            v{program.version}
                          </span>
                        </div>
                        {/* Modificar los botones de añadir y eliminar programas para desactivarlos cuando la computadora no está activa */}
                        <Button
                          variant='ghost'
                          size='icon'
                          className='h-6 w-6'
                          onClick={() => removeProgram(program.id)}
                          disabled={selectedComputer.status !== 'Activo'}
                        >
                          <Trash2 className='h-4 w-4' />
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

      {/* Diálogo para añadir computadora */}
      <Dialog open={addComputerDialogOpen} onOpenChange={setAddComputerDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Añadir Nueva Computadora</DialogTitle>
            <DialogDescription>Añadir una nueva computadora al sistema de gestión</DialogDescription>
          </DialogHeader>
          <AddComputerForm onAddComputer={()=> setAddComputerDialogOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Diálogo de Añadir Programa */}
      <Dialog
        open={addProgramDialogOpen}
        onOpenChange={setAddProgramDialogOpen}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>
              Añadir Programa a la Computadora {selectedComputer?.id}
            </DialogTitle>
            <DialogDescription>
              Introduzca los detalles del programa que desea instalar.
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid grid-cols-4 items-center gap-4'>
              <Label htmlFor='program-name' className='text-right'>
                Nombre
              </Label>
              <Input
                id='program-name'
                value={newProgram.name}
                onChange={(e) =>
                  setNewProgram({ ...newProgram, name: e.target.value })
                }
                className='col-span-3'
                placeholder='ej. Adobe Photoshop'
              />
            </div>
            <div className='grid grid-cols-4 items-center gap-4'>
              <Label htmlFor='program-version' className='text-right'>
                Versión
              </Label>
              <Input
                id='program-version'
                value={newProgram.version}
                onChange={(e) =>
                  setNewProgram({ ...newProgram, version: e.target.value })
                }
                className='col-span-3'
                placeholder='ej. 23.5.0'
              />
            </div>
          </div>
          <div className='flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={() => setAddProgramDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button onClick={addProgramToComputer} disabled={addingProgram}>
              {addingProgram ? (
                <>
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                  Añadiendo...
                </>
              ) : (
                'Añadir Programa'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Instalación por Lotes */}
      <Dialog
        open={batchProgramDialogOpen}
        onOpenChange={setBatchProgramDialogOpen}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Instalación de Programa por Lotes</DialogTitle>
            <DialogDescription>
              Instalar un programa en {selectedComputerIds.length} computadoras
              seleccionadas
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid grid-cols-4 items-center gap-4'>
              <Label htmlFor='batch-program-name' className='text-right'>
                Nombre
              </Label>
              <Input
                id='batch-program-name'
                value={batchProgram.name}
                onChange={(e) =>
                  setBatchProgram({ ...batchProgram, name: e.target.value })
                }
                className='col-span-3'
                placeholder='ej. Adobe Photoshop'
              />
            </div>
            <div className='grid grid-cols-4 items-center gap-4'>
              <Label htmlFor='batch-program-version' className='text-right'>
                Versión
              </Label>
              <Input
                id='batch-program-version'
                value={batchProgram.version}
                onChange={(e) =>
                  setBatchProgram({ ...batchProgram, version: e.target.value })
                }
                className='col-span-3'
                placeholder='ej. 23.5.0'
              />
            </div>
          </div>
          <div className='flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={() => setBatchProgramDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={executeBatchInstall}
              disabled={
                !batchProgram.name || !batchProgram.version || processingBatch
              }
            >
              {processingBatch ? (
                <>
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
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
      <Dialog
        open={batchUninstallDialogOpen}
        onOpenChange={setBatchUninstallDialogOpen}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Desinstalación de Programa por Lotes</DialogTitle>
            <DialogDescription>
              Seleccione un programa para desinstalar de{' '}
              {selectedComputerIds.length} computadoras seleccionadas
            </DialogDescription>
          </DialogHeader>

          <div className='py-4'>
            <div className='mb-4'>
              <Label className='text-sm font-medium mb-2 block'>
                Seleccione el Programa a Desinstalar
              </Label>

              {getUniquePrograms().length === 0 ? (
                <p className='text-sm text-muted-foreground py-2'>
                  No hay programas instalados en las computadoras seleccionadas
                </p>
              ) : (
                <RadioGroup
                  value={programToUninstall.toString()}
                  onValueChange={(value) =>
                    setProgramToUninstall(parseInt(value))
                  }
                  className='space-y-2'
                >
                  {getUniquePrograms().map((program) => (
                    <div
                      key={program.id}
                      className='flex items-center space-x-2'
                    >
                      <RadioGroupItem
                        value={program.id.toString()}
                        id={`program-${program.id}`}
                      />
                      <Label htmlFor={`program-${program.id}`}>
                        {program.name} {program.version}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </div>
          </div>

          <div className='flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={() => setBatchUninstallDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              variant='destructive'
              onClick={executeBatchUninstall}
              disabled={
                !programToUninstall ||
                getUniquePrograms().length === 0 ||
                processingBatch
              }
            >
              {processingBatch ? (
                <>
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                  Desinstalando...
                </>
              ) : (
                'Desinstalar'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
