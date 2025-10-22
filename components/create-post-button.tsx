"use client"

import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CreatePostDialog } from "@/components/create-post-dialog"
import { useState } from "react"

export function CreatePostButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="w-full h-12 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-medium"
        size="lg"
      >
        <Plus className="h-5 w-5 mr-2" />
        Share Your House Crush
      </Button>

      <CreatePostDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  )
}
