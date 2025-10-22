"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { CreateGroupDialog } from "@/components/create-group-dialog"

interface AddToGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  postId: string
  onGroupAssigned: (group: { id: string; name: string; color: string }) => void
}

const defaultGroups = [
  { id: "dream-homes", name: "Dream Homes", color: "bg-purple-100 text-purple-800" },
  { id: "unique-finds", name: "Unique Finds", color: "bg-orange-100 text-orange-800" },
  { id: "investment", name: "Investment Properties", color: "bg-blue-100 text-blue-800" },
  { id: "favorites", name: "Favorites", color: "bg-pink-100 text-pink-800" },
]

export function AddToGroupDialog({ open, onOpenChange, postId, onGroupAssigned }: AddToGroupDialogProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>("")
  const [showCreateGroup, setShowCreateGroup] = useState(false)
  const [customGroups, setCustomGroups] = useState<Array<{ id: string; name: string; color: string }>>([])

  const allGroups = [...defaultGroups, ...customGroups]

  const handleAssignToGroup = () => {
    const group = allGroups.find((g) => g.id === selectedGroup)
    if (group) {
      onGroupAssigned(group)
      setSelectedGroup("")
    }
  }

  const handleGroupCreated = (newGroup: { id: string; name: string; color: string }) => {
    setCustomGroups((prev) => [...prev, newGroup])
    setSelectedGroup(newGroup.id)
    setShowCreateGroup(false)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add to Group</DialogTitle>
            <DialogDescription>Choose a group to organize this house crush or create a new one.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger>
                <SelectValue placeholder="Select a group" />
              </SelectTrigger>
              <SelectContent>
                {allGroups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={`text-xs ${group.color}`}>
                        {group.name}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowCreateGroup(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create New Group
            </Button>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignToGroup} disabled={!selectedGroup}>
              Add to Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CreateGroupDialog open={showCreateGroup} onOpenChange={setShowCreateGroup} onGroupCreated={handleGroupCreated} />
    </>
  )
}
