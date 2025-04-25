"use client"

import { useState } from "react"
import type { Computer, Program } from "@/types/computer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, Monitor } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ComputerListProps {
  computers: Computer[]
  onAddProgram: (computerId: string, program: Program) => void
  onRemoveProgram: (computerId: string, programId: string) => void
}

export function ComputerList({ computers, onAddProgram, onRemoveProgram }: ComputerListProps) {
  const [selectedComputer, setSelectedComputer] = useState<Computer | null>(null)
  const [newProgram, setNewProgram] = useState({ name: "", version: "" })
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleAddProgram = () => {
    if (selectedComputer && newProgram.name && newProgram.version) {
      onAddProgram(selectedComputer.id, {
        id: `p${Date.now()}`,
        name: newProgram.name,
        version: newProgram.version,
      })
      setNewProgram({ name: "", version: "" })
      setDialogOpen(false)
    }
  }

  const openAddProgramDialog = (computer: Computer) => {
    setSelectedComputer(computer)
    setNewProgram({ name: "", version: "" })
    setDialogOpen(true)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {computers.map((computer) => (
        <Card key={computer.id} className="overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  {computer.name}
                </CardTitle>
                <CardDescription>{computer.location}</CardDescription>
              </div>
              <Badge variant={computer.status === "Active" ? "default" : "destructive"}>{computer.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-2">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium">Installed Programs</h3>
                <Button variant="outline" size="sm" className="h-8 px-2" onClick={() => openAddProgramDialog(computer)}>
                  <Plus className="h-4 w-4 mr-1" /> Add Program
                </Button>
              </div>
              <ScrollArea className="h-[180px] rounded-md border p-2">
                {computer.programs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No programs installed</p>
                ) : (
                  <ul className="space-y-2">
                    {computer.programs.map((program) => (
                      <li
                        key={program.id}
                        className="flex justify-between items-center p-2 text-sm rounded-md hover:bg-muted"
                      >
                        <div>
                          <span className="font-medium">{program.name}</span>
                          <span className="text-xs text-muted-foreground ml-2">v{program.version}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => onRemoveProgram(computer.id, program.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </ScrollArea>
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Program to {selectedComputer?.name}</DialogTitle>
            <DialogDescription>Enter the details of the program you want to install.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="program-name" className="text-right">
                Name
              </Label>
              <Input
                id="program-name"
                value={newProgram.name}
                onChange={(e) => setNewProgram({ ...newProgram, name: e.target.value })}
                className="col-span-3"
                placeholder="e.g. Adobe Photoshop"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="program-version" className="text-right">
                Version
              </Label>
              <Input
                id="program-version"
                value={newProgram.version}
                onChange={(e) => setNewProgram({ ...newProgram, version: e.target.value })}
                className="col-span-3"
                placeholder="e.g. 23.5.0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddProgram}>Add Program</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
