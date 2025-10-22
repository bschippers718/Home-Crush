"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Heart } from "lucide-react"

interface Comment {
  id: string
  user: {
    name: string
    avatar: string
    username: string
  }
  text: string
  timeAgo: string
  likes: number
}

interface CommentsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  postId: string
  onCommentAdded: () => void
}

// Mock comments data
const mockComments: Comment[] = [
  {
    id: "1",
    user: {
      name: "Emma Wilson",
      avatar: "/woman-profile.png",
      username: "emmaw",
    },
    text: "This is absolutely gorgeous! The architecture is stunning 😍",
    timeAgo: "1h",
    likes: 12,
  },
  {
    id: "2",
    user: {
      name: "David Kim",
      avatar: "/man-profile.png",
      username: "davidk",
    },
    text: "I love the modern touches while keeping the classic charm. Dream house!",
    timeAgo: "45m",
    likes: 8,
  },
  {
    id: "3",
    user: {
      name: "Lisa Chen",
      avatar: "/woman-profile.png",
      username: "lisac",
    },
    text: "The landscaping is perfection. Those hedges! 🌿",
    timeAgo: "30m",
    likes: 5,
  },
]

export function CommentsDialog({ open, onOpenChange, postId, onCommentAdded }: CommentsDialogProps) {
  const [comments, setComments] = useState<Comment[]>(mockComments)
  const [newComment, setNewComment] = useState("")

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    const comment: Comment = {
      id: Date.now().toString(),
      user: {
        name: "You",
        avatar: "/placeholder.svg",
        username: "you",
      },
      text: newComment,
      timeAgo: "now",
      likes: 0,
    }

    setComments([comment, ...comments])
    setNewComment("")
    onCommentAdded()

    // Here you would typically send the comment to your backend
    console.log("Adding comment to post", postId, ":", newComment)
  }

  const handleLikeComment = (commentId: string) => {
    setComments(
      comments.map((comment) => (comment.id === commentId ? { ...comment, likes: comment.likes + 1 } : comment)),
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Comments</DialogTitle>
        </DialogHeader>

        {/* Comments List */}
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarImage src={comment.user.avatar || "/placeholder.svg"} alt={comment.user.name} />
                  <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{comment.user.name}</span>
                    <span className="text-muted-foreground text-xs">@{comment.user.username}</span>
                    <span className="text-muted-foreground text-xs">•</span>
                    <span className="text-muted-foreground text-xs">{comment.timeAgo}</span>
                  </div>
                  <p className="text-sm text-pretty leading-relaxed mb-2">{comment.text}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-muted-foreground hover:text-red-500"
                    onClick={() => handleLikeComment(comment.id)}
                  >
                    <Heart className="h-3 w-3 mr-1" />
                    <span className="text-xs">{comment.likes}</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Add Comment Form */}
        <form onSubmit={handleSubmitComment} className="flex gap-2 pt-4 border-t">
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarImage src="/placeholder.svg" alt="You" />
            <AvatarFallback>Y</AvatarFallback>
          </Avatar>
          <div className="flex-1 flex gap-2">
            <Input
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newComment.trim()}
              className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
