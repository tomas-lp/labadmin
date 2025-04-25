"use client"

import { useState } from "react"
import type { Computer, Program } from "@/types/computer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2 } from "lucide-react"

interface BatchProgramInstallProps {
  computers: Computer[]
  onInstall: (computerIds: string[], program: Program) => void
}

export function BatchProgramInstall({ computers, onInstall }: BatchProgramInstallProps) {
  const [selectedComputers, setSelectedComputers] = useState<string[]>([])
  const [program, setProgram] = useState({ name: "", version: "" })
  const [success, setSuccess] = useState(false)

  const handleToggleComputer = (computerId: string) => {
    setSelectedComputers((prev) =>
      prev.includes(computerId) ? prev.filter((id) => id !== computerId) : [...prev, computerId],
    )
  }

  const handleSelectAll = () => {
    if (selectedComputers.length === computers.length) {
      setSelectedComputers([])
    } else {
      setSelectedComputers(computers.map((c) => c.id))
    }
  }

  const handleInstall = () => {
    if (selectedComputers.length > 0 && program.name && program.version) {
      onInstall(selectedComputers, {
        id: `p${Date.now()}`,
        name: program.name,
        version: program.version,
      })
      setProgram({ name: "", version: "" })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <div className="space-y-6">
      {success && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-600">
            Program successfully installed on selected computers
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <Label className="text-base">Program Details</Label>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="program-name">Name</Label>
              <Input
                id="program-name"
                value={program.name}
                onChange={(e) => setProgram({ ...program, name: e.target.value })}
                placeholder="e.g. Visual Studio Code"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="program-version">Version</Label>
              <Input
                id="program-version"
                value={program.version}
                onChange={(e) => setProgram({ ...program, version: e.target.value })}
                placeholder="e.g. 1.77.3"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-base">Select Computers</Label>
            <Button variant="outline" size="sm" onClick={handleSelectAll} className="h-8">
              {selectedComputers.length === computers.length ? "Deselect All" : "Select All"}
            </Button>
          </div>

          <ScrollArea className="h-[200px] rounded-md border p-4">
            <div className="space-y-4">
              {computers.map((computer) => (
                <div key={computer.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`computer-${computer.id}`}
                    checked={selectedComputers.includes(computer.id)}
                    onCheckedChange={() => handleToggleComputer(computer.id)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor={`computer-${computer.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {computer.name}
                    </label>
                    <p className="text-sm text-muted-foreground">
                      {computer.location} • {computer.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {selectedComputers.length} computer{selectedComputers.length !== 1 ? "s" : ""} selected
        </div>
        <Button onClick={handleInstall} disabled={selectedComputers.length === 0 || !program.name || !program.version}>
          Install Program
        </Button>
      </div>
    </div>
  )
}
