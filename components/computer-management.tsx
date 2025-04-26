"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ComputerGrid } from "@/components/computer-grid"
import { AddComputerForm } from "@/components/add-computer-form"
import { TaskManagement } from "@/components/task-management"
import { ScheduleManagement } from "@/components/schedule-management"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import type { Computer } from "@/types/computer"

export function ComputerManagement() {
  const [computers, setComputers] = useState<Computer[]>([])
  const [addComputerDialogOpen, setAddComputerDialogOpen] = useState(false)

  const addComputer = (computer: Computer) => {
    setComputers([...computers, computer])
    setAddComputerDialogOpen(false) // Cerrar el diálogo después de añadir
  }

  return (
    <Tabs defaultValue="computers" className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-8">
        <TabsTrigger value="computers">Computadoras</TabsTrigger>
        <TabsTrigger value="tasks">Tareas</TabsTrigger>
        <TabsTrigger value="schedule">Horarios</TabsTrigger>
      </TabsList>

      <TabsContent value="computers">
        <div className="mb-6 flex justify-end">
          <Button className='w-full lg:w-auto' onClick={() => setAddComputerDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Añadir Computadora
          </Button>
        </div>
        <ComputerGrid />

        {/* Diálogo para añadir computadora */}
        <Dialog open={addComputerDialogOpen} onOpenChange={setAddComputerDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Añadir Nueva Computadora</DialogTitle>
              <DialogDescription>Añadir una nueva computadora al sistema de gestión</DialogDescription>
            </DialogHeader>
            <AddComputerForm onAddComputer={addComputer} />
          </DialogContent>
        </Dialog>
      </TabsContent>

      <TabsContent value="tasks">
        <TaskManagement />
      </TabsContent>

      <TabsContent value="schedule">
        <ScheduleManagement />
      </TabsContent>
    </Tabs>
  )
}
