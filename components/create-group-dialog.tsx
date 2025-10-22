"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, Palette } from "lucide-react"

interface CreateGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateGroup: (group: { name: string; color: string }) => void
}

const COLOR_OPTIONS = [
  { name: "Purple", value: "bg-purple-100 text-purple-800", preview: "bg-purple-500" },
  { name: "Blue", value: "bg-blue-100 text-blue-800", preview: "bg-blue-500" },
  { name: "Green", value: "bg-green-100 text-green-800", preview: "bg-green-500" },
  { name: "Orange", value: "bg-orange-100 text-orange-800", preview: "bg-orange-500" },
  { name: "Pink", value: "bg-pink-100 text-pink-800", preview: "bg-pink-500" },
  { name: "Yellow", value: "bg-yellow-100 text-yellow-800", preview: "bg-yellow-500" },
  { name: "Red", value: "bg-red-100 text-red-800", preview: "bg-red-500" },
  { name: "Indigo", value: "bg-indigo-100 text-indigo-800", preview: "bg-indigo-500" },
]

export function CreateGroupDialog({ open, onOpenChange, onCreateGroup }: CreateGroupDialogProps) {
  const [groupName, setGroupName] = useState("")
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].value)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (groupName.trim()) {
      onCreateGroup({
        name: groupName.trim(),
        color: selectedColor,
      })
      setGroupName("")
      setSelectedColor(COLOR_OPTIONS[0].value)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
    setGroupName("")
    setSelectedColor(COLOR_OPTIONS[0].value)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Users className="h-5 w-5" />
            Create New Group
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="groupName">Group Name</Label>
            <Input
              id="groupName"
              placeholder="e.g., Cozy Cabins, Modern Minimalist..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
              maxLength={30}
            />
            <p className="text-xs text-muted-foreground">{groupName.length}/30 characters</p>
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Choose Color
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setSelectedColor(color.value)}
                  className={`
                    flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all
                    ${
                      selectedColor === color.value
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }
                  `}
                >
                  <div className={`w-6 h-6 rounded-full ${color.preview}`} />
                  <span className="text-xs font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {groupName && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Preview:</p>
              <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${selectedColor}`}>
                {groupName}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleCancel} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!groupName.trim()}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              Create Group
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
