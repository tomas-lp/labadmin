import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ComputerGrid } from "@/components/computer-grid"
import { TaskManagement } from "@/components/task-management"
import { ScheduleManagement } from "@/components/schedule-management"

export function ComputerManagement() {
  return (
    <Tabs defaultValue="computers" className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-8">
        <TabsTrigger value="computers">Computadoras</TabsTrigger>
        <TabsTrigger value="tasks">Tareas</TabsTrigger>
        <TabsTrigger value="schedule">Horarios</TabsTrigger>
      </TabsList>

      <TabsContent value="computers">
        <ComputerGrid />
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
