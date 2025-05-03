// src/store/computerStore.ts
import { create } from 'zustand';
import { toast } from 'sonner';
import {
  getComputersByRoom,
  updateComputerStatus as updateStatus,
  addProgramToComputer as addProgram,
  removeProgramFromComputer,
  batchInstallProgram,
  batchRemoveProgram,
  createComputer,
} from '@/services/computersService';
import { getRooms } from '@/services/roomsService';
import type { Computer, Program, Room } from '@/types/computer';

type ComputerState = {
  // Estado
  computers: Computer[];
  rooms: Room[];
  selectedRoomId: number | null;
  loading: boolean;
  selectedComputer: Computer | null;
  newProgram: { name: string; version: string };
  addProgramDialogOpen: boolean;
  addingProgram: boolean;
  batchMode: 'none' | 'install' | 'uninstall';
  selectedComputerIds: number[];
  batchProgramDialogOpen: boolean;
  batchProgram: { name: string; version: string };
  batchUninstallDialogOpen: boolean;
  programToUninstall: number;
  processingBatch: boolean;
  filterProgram: Program | null;
  updatingStatus: boolean;

  // Acciones
  fetchRooms: () => Promise<void>;
  fetchComputers: () => Promise<void>;
  handleRoomChange: (roomId: number) => void;
  handleComputerClick: (computer: Computer) => void;
  closeDialog: () => void;
  openAddProgramDialog: () => void;
  setNewProgram: (newProgram: { name: string; version: string }) => void;
  setAddProgramDialogOpen: (open: boolean) => void;
  setBatchProgramDialogOpen: (open: boolean) => void;
  setBatchProgram: (program: { name: string; version: string }) => void;
  setBatchUninstallDialogOpen: (open: boolean) => void;
  setProgramToUninstall: (programId: number) => void;
  setFilterProgram: (program: Program | null) => void;
  addComputer: (
    computerName: string,
    computerStatus: string,
    computerRoomId: number,
    rowNumber: number,
    columnNumber: number
  ) => Promise<{ data: Computer; success: boolean } | undefined>;
  updateComputerStatus: (
    computerId: number,
    newStatus: 'Activo' | 'Desconectado'
  ) => Promise<void>;
  addProgramToComputer: () => Promise<void>;
  removeProgram: (programId: number) => Promise<void>;
  startBatchInstall: () => void;
  startBatchUninstall: () => void;
  cancelBatchOperation: () => void;
  selectAllActiveComputers: () => void;
  proceedToBatchProgram: () => void;
  executeBatchInstall: () => Promise<void>;
  executeBatchUninstall: () => Promise<void>;
  clearProgramFilter: () => void;

  // Funciones auxiliares
  getUniquePrograms: () => Program[];
  getAllUniquePrograms: () => Program[];
  getStatusColor: (status: string) => string;
  hasFilteredProgram: (computer: Computer) => boolean;
  getSelectedRoomName: () => string;
  countActiveComputers: () => number;
  countComputersWithFilteredProgram: () => number;
};

export const useComputerStore = create<ComputerState>((set, get) => ({
  // Estado inicial
  computers: [],
  rooms: [],
  selectedRoomId: null,
  loading: true,
  selectedComputer: null,
  newProgram: { name: '', version: '' },
  addProgramDialogOpen: false,
  addingProgram: false,
  batchMode: 'none',
  selectedComputerIds: [],
  batchProgramDialogOpen: false,
  batchProgram: { name: '', version: '' },
  batchUninstallDialogOpen: false,
  programToUninstall: -1,
  processingBatch: false,
  filterProgram: null,
  updatingStatus: false,

  // Acciones
  fetchRooms: async () => {
    try {
      const response = await getRooms();
      set((state) => ({
        rooms: response,
        // Establecer la primera sala como seleccionada por defecto si no hay ninguna seleccionada
        selectedRoomId:
          state.selectedRoomId || (response.length > 0 ? response[0].id : null),
      }));

      // Si tenemos un roomId, cargar las computadoras
      if (get().selectedRoomId) {
        get().fetchComputers();
      }
    } catch (error) {
      console.error('Error al cargar las salas:', error);
      toast.error('Error al cargar las salas. Por favor, inténtelo de nuevo.');
    }
  },

  fetchComputers: async () => {
    const { selectedRoomId } = get();

    if (!selectedRoomId) return;

    try {
      set({ loading: true });
      const response = await getComputersByRoom(selectedRoomId);
      set({ computers: response });
    } catch (error) {
      console.error('Error al cargar las computadoras:', error);
      toast.error(
        'Error al cargar las computadoras. Por favor, inténtelo de nuevo.'
      );
    } finally {
      set({ loading: false });
    }
  },

  handleRoomChange: (roomId: number) => {
    set({
      selectedRoomId: roomId,
      batchMode: 'none',
      selectedComputerIds: [],
      filterProgram: null,
    });

    // Cargar computadoras de la nueva sala
    get().fetchComputers();
  },

  handleComputerClick: (computer: Computer) => {
    const { batchMode, selectedComputerIds } = get();

    if (batchMode !== 'none') {
      // En modo por lotes, al hacer clic se seleccionan/deseleccionan computadoras
      if (selectedComputerIds.includes(computer.id)) {
        set({
          selectedComputerIds: selectedComputerIds.filter(
            (id) => id !== computer.id
          ),
        });
      } else {
        set({ selectedComputerIds: [...selectedComputerIds, computer.id] });
      }
    } else {
      // Modo normal, mostrar detalles de la computadora
      set({ selectedComputer: computer });
    }
  },

  closeDialog: () => {
    set({ selectedComputer: null });
  },

  openAddProgramDialog: () => {
    set({ addProgramDialogOpen: true });
  },

  setNewProgram: (newProgram) => {
    set({ newProgram });
  },

  setAddProgramDialogOpen: (open) => {
    set({ addProgramDialogOpen: open });
  },

  setBatchProgramDialogOpen: (open) => {
    set({ batchProgramDialogOpen: open });
  },

  setBatchProgram: (program) => {
    set({ batchProgram: program });
  },

  setBatchUninstallDialogOpen: (open) => {
    set({ batchUninstallDialogOpen: open });
  },

  setProgramToUninstall: (programId) => {
    set({ programToUninstall: programId });
  },

  setFilterProgram: (program) => {
    set({ filterProgram: program });
  },

  addComputer: async (
    computerName,
    computerStatus,
    computerRoomId,
    rowNumber,
    columnNumber
  ) => {
    try {
      set({ loading: true });
      const response = await createComputer(
        computerName,
        computerStatus,
        computerRoomId,
        rowNumber,
        columnNumber
      );

      if (!response.success) {
        throw new Error('Error al añadir la computadora');
      }

      const newComputer = { ...response.data, programs: [] };

      set((state) => ({
        computers: [...state.computers, newComputer],
      }));

      toast('Computadora añadida');
      return response;
    } catch (error) {
      console.error('Error al añadir la computadora:', error);
      toast('Error al añadir la computadora. Por favor, inténtelo de nuevo.');
    } finally {
      set({ loading: false });
    }
  },

  updateComputerStatus: async (computerId, newStatus) => {
    try {
      set({ updatingStatus: true });
      await updateStatus(computerId, newStatus);

      set((state) => ({
        computers: state.computers.map((computer) =>
          computer.id === computerId
            ? { ...computer, status: newStatus }
            : computer
        ),
        // Actualizar la computadora seleccionada si corresponde
        selectedComputer:
          state.selectedComputer && state.selectedComputer.id === computerId
            ? { ...state.selectedComputer, status: newStatus }
            : state.selectedComputer,
      }));

      toast(
        `El estado de la Computadora ${computerId} ha sido actualizado a ${newStatus}`
      );
    } catch (error) {
      console.error('Error al actualizar el estado:', error);
      toast(
        'Error al actualizar el estado de la computadora. Por favor, inténtelo de nuevo.'
      );
    } finally {
      set({ updatingStatus: false });
    }
  },

  addProgramToComputer: async () => {
    const { selectedComputer, newProgram } = get();

    if (!selectedComputer || !newProgram.name || !newProgram.version) return;

    try {
      set({ addingProgram: true });
      const response = await addProgram(
        selectedComputer.id,
        newProgram.name,
        newProgram.version
      );

      set((state) => ({
        computers: state.computers.map((computer) => {
          if (computer.id === selectedComputer.id) {
            // Comprobar si el programa ya existe
            const programExists = computer.programs?.some(
              (p) => p.name === newProgram.name
            );
            if (programExists) {
              // Actualizar versión si el programa existe
              return {
                ...computer,
                programs: computer.programs?.map((p) =>
                  p.name === newProgram.name
                    ? { ...p, version: newProgram.version }
                    : p
                ),
              };
            } else {
              // Añadir nuevo programa
              const newProgramsArray = computer.programs
                ? [
                    ...computer.programs,
                    {
                      id: response.id,
                      name: newProgram.name,
                      version: newProgram.version,
                    },
                  ]
                : [
                    {
                      id: response.id,
                      name: newProgram.name,
                      version: newProgram.version,
                    },
                  ];

              return {
                ...computer,
                programs: newProgramsArray,
              };
            }
          }
          return computer;
        }),
        // Actualizar la computadora seleccionada
        selectedComputer: {
          ...selectedComputer,
          programs: [...selectedComputer.programs, response],
        },
        newProgram: { name: '', version: '' },
        addProgramDialogOpen: false,
      }));

      toast(
        `Se ha añadido correctamente ${response.name} a la Computadora ${selectedComputer.id}`
      );
    } catch (error) {
      console.error('Error al añadir el programa:', error);
      toast(`Error al añadir el programa. Por favor, inténtelo de nuevo.`);
    } finally {
      set({ addingProgram: false });
    }
  },

  removeProgram: async (programId) => {
    const { selectedComputer } = get();

    if (!selectedComputer) return;

    try {
      const response = await removeProgramFromComputer(
        selectedComputer.id,
        programId
      );

      if (!response.success) {
        throw new Error('Error al eliminar el programa');
      }

      set((state) => ({
        computers: state.computers.map((computer) => {
          if (computer.id === selectedComputer.id) {
            return {
              ...computer,
              programs: computer.programs.filter((p) => p.id !== programId),
            };
          }
          return computer;
        }),
        // Actualizar la computadora seleccionada
        selectedComputer: {
          ...selectedComputer,
          programs: selectedComputer.programs.filter((p) => p.id !== programId),
        },
      }));

      toast(
        `Se ha eliminado correctamente el programa de la Computadora ${selectedComputer.id}`
      );
    } catch (error) {
      console.error('Error al eliminar el programa:', error);
      toast(`Error al eliminar el programa. Por favor, inténtelo de nuevo.`);
    }
  },

  startBatchInstall: () => {
    set({
      batchMode: 'install',
      selectedComputerIds: [],
    });
  },

  startBatchUninstall: () => {
    set({
      batchMode: 'uninstall',
      selectedComputerIds: [],
    });
  },

  cancelBatchOperation: () => {
    set({
      batchMode: 'none',
      selectedComputerIds: [],
    });
  },

  selectAllActiveComputers: () => {
    const { computers, selectedComputerIds } = get();
    const activeComputerIds = computers
      .filter((computer) => computer.status === 'Activo')
      .map((computer) => computer.id);

    if (selectedComputerIds.length === activeComputerIds.length) {
      // Si todas las computadoras activas ya están seleccionadas, deseleccionar todas
      set({ selectedComputerIds: [] });
    } else {
      // Seleccionar todas las computadoras activas
      set({ selectedComputerIds: activeComputerIds });
    }
  },

  proceedToBatchProgram: () => {
    const { batchMode } = get();

    if (batchMode === 'install') {
      set({
        batchProgram: { name: '', version: '' },
        batchProgramDialogOpen: true,
      });
    } else if (batchMode === 'uninstall') {
      set({ batchUninstallDialogOpen: true });
    }
  },

  executeBatchInstall: async () => {
    const { batchProgram, selectedComputerIds } = get();

    if (
      !batchProgram.name ||
      !batchProgram.version ||
      selectedComputerIds.length === 0
    )
      return;

    try {
      set({ processingBatch: true });
      const response = await batchInstallProgram(
        selectedComputerIds,
        batchProgram.name,
        batchProgram.version
      );

      if (!response.success) {
        throw new Error('Error en la instalación por lotes');
      }

      set((state) => ({
        computers: state.computers.map((computer) => {
          if (selectedComputerIds.includes(computer.id)) {
            // Comprobar si el programa ya existe
            const programExists = computer.programs.some(
              (p) => p.name === batchProgram.name
            );
            if (programExists) {
              // Actualizar versión si el programa existe
              return {
                ...computer,
                programs: computer.programs.map((p) =>
                  p.name === batchProgram.name
                    ? { ...p, version: batchProgram.version }
                    : p
                ),
              };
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
              };
            }
          }
          return computer;
        }),
        batchProgramDialogOpen: false,
        batchMode: 'none',
        selectedComputerIds: [],
      }));

      toast(
        `Se ha instalado correctamente ${batchProgram.name} en ${response.installedCount} computadoras`
      );
    } catch (error) {
      console.error('Error en la instalación por lotes:', error);
      toast(
        `Error en la instalación por lotes. Por favor, inténtelo de nuevo.`
      );
    } finally {
      set({ processingBatch: false });
    }
  },

  executeBatchUninstall: async () => {
    const { programToUninstall, selectedComputerIds } = get();

    if (
      !programToUninstall ||
      programToUninstall <= 0 ||
      selectedComputerIds.length === 0
    )
      return;

    try {
      set({ processingBatch: true });
      const response = await batchRemoveProgram(
        selectedComputerIds,
        programToUninstall
      );

      if (!response.success) {
        throw new Error('Error en la desinstalación por lotes');
      }

      set((state) => ({
        computers: state.computers.map((computer) => {
          if (selectedComputerIds.includes(computer.id)) {
            return {
              ...computer,
              programs: computer.programs.filter(
                (p) => p.id !== programToUninstall
              ),
            };
          }
          return computer;
        }),
        batchUninstallDialogOpen: false,
        batchMode: 'none',
        selectedComputerIds: [],
      }));

      toast(
        `Se ha desinstalado correctamente el programa de ${response.uninstalledCount} computadoras`
      );
    } catch (error) {
      console.error('Error en la desinstalación por lotes:', error);
      toast(
        `Error en la desinstalación por lotes. Por favor, inténtelo de nuevo.`
      );
    } finally {
      set({ processingBatch: false });
    }
  },

  clearProgramFilter: () => {
    set({ filterProgram: null });
  },

  // Funciones auxiliares
  getUniquePrograms: () => {
    const { computers, selectedComputerIds } = get();
    const uniquePrograms = new Set<Program>();

    selectedComputerIds.forEach((id) => {
      const computer = computers.find((c) => c.id === id);
      if (computer) {
        computer.programs.forEach((program) => {
          const found = Array.from(uniquePrograms).find(
            (p) => p.id === program.id
          );
          if (!found) {
            uniquePrograms.add(program);
          }
        });
      }
    });

    // Return the unique programs sorted by name
    return Array.from(uniquePrograms).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  },

  getAllUniquePrograms: () => {
    const { computers } = get();
    const uniquePrograms = new Set<Program>();

    computers.forEach((computer) => {
      computer.programs.forEach((program) => {
        const found = Array.from(uniquePrograms).find(
          (p) => p.id === program.id
        );
        if (!found) {
          uniquePrograms.add(program);
        }
      });
    });

    return Array.from(uniquePrograms).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  },

  getStatusColor: (status) => {
    switch (status) {
      case 'Activo':
        return 'bg-green-100 border-green-400';
      case 'Desconectado':
        return 'bg-red-100 border-red-400';
      default:
        return 'bg-gray-100 border-gray-400';
    }
  },

  hasFilteredProgram: (computer) => {
    const { filterProgram } = get();
    if (!filterProgram) return false;
    return computer.programs.some((program) => program.id === filterProgram.id);
  },

  getSelectedRoomName: () => {
    const { selectedRoomId, rooms } = get();
    if (!selectedRoomId) return 'Seleccionar Sala';
    const room = rooms.find((r) => r.id === selectedRoomId);
    return room ? room.name : 'Seleccionar Sala';
  },

  countActiveComputers: () => {
    const { computers } = get();
    return computers.filter((computer) => computer.status === 'Activo').length;
  },

  countComputersWithFilteredProgram: () => {
    const { computers, filterProgram } = get();
    if (!filterProgram) return 0;
    return computers.filter((computer) =>
      computer.programs.some((program) => program.id === filterProgram.id)
    ).length;
  },
}));
