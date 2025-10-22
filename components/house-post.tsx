"use client"

import { Heart, MessageCircle, Share, Bed, Bath, Square, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CommentsDialog } from "@/components/comments-dialog"
import { AddToGroupDialog } from "@/components/add-to-group-dialog"
import { BrokerReportCard } from "@/components/broker-report-card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

interface HousePostProps {
  post: {
    id: string
    user: {
      name: string
      avatar: string
      username: string
    }
    house: {
      image: string
      price: string
      address: string
      beds: number
      baths: number
      sqft: number
    }
    broker?: {
      name: string
      marketDate: string
      askingPrice: string
      performanceScore: number
      salesHistory: {
        totalSales: number
        averageDaysOnMarket: number
        averageSalePriceVsAsking: number
        successRate: number
      }
    }
    caption: string
    likes: number
    comments: number
    timeAgo: string
    group?: {
      id: string
      name: string
      color: string
    }
    tags?: string[]
    vibes?: {
      tacoTrucks: number
      publicTransit: number
      noise: number
      schools: number
      restaurants: number
      dogFriendly: number
      safety: number
      nightlife: number
    }
    priceSentiment?: {
      overVotes: number
      underVotes: number
    }
  }
}

export function HousePost({ post }: HousePostProps) {
  console.log("HousePost: Rendering post:", post.id, post.user.name, post.house.address)
  
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post.likes)
  const [showComments, setShowComments] = useState(false)
  const [commentCount, setCommentCount] = useState(post.comments)
  const [showAddToGroup, setShowAddToGroup] = useState(false)
  const [currentGroup, setCurrentGroup] = useState(post.group)
  const [showAddVibe, setShowAddVibe] = useState(false)
  const [customVibes, setCustomVibes] = useState<Array<{ key: string; emoji: string; label: string; count: number }>>([])

  const [vibes, setVibes] = useState(
    post.vibes || {
      tacoTrucks: 0,
      publicTransit: 0,
      noise: 0,
      schools: 0,
      restaurants: 0,
      dogFriendly: 0,
      safety: 0,
      nightlife: 0,
    },
  )
  const [userVotes, setUserVotes] = useState<Set<string>>(new Set())

  const [priceSentiment, setPriceSentiment] = useState(post.priceSentiment || { overVotes: 0, underVotes: 0 })
  const [userPriceVote, setUserPriceVote] = useState<"over" | "under" | null>(null)

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1))
    console.log(`${isLiked ? "Unliked" : "Liked"} post ${post.id}`)
  }

  const handleCommentAdded = () => {
    setCommentCount((prev) => prev + 1)
  }

  const handleGroupAssigned = (group: { id: string; name: string; color: string }) => {
    setCurrentGroup(group)
    setShowAddToGroup(false)
  }

  const handleVibeVote = (vibeKey: string) => {
    if (userVotes.has(vibeKey)) return // Prevent multiple votes

    // Handle custom vibes
    if (vibeKey.startsWith('custom_')) {
      setCustomVibes((prev) => 
        prev.map((vibe) => 
          vibe.key === vibeKey ? { ...vibe, count: vibe.count + 1 } : vibe
        )
      )
    } else {
      // Handle default vibes
      setVibes((prev) => ({
        ...prev,
        [vibeKey as keyof typeof vibes]: prev[vibeKey as keyof typeof vibes] + 1,
      }))
    }
    
    setUserVotes((prev) => new Set([...prev, vibeKey]))
    console.log(`Voted for ${vibeKey} on post ${post.id}`)
  }

  const handlePriceVote = (vote: "over" | "under") => {
    if (userPriceVote) return // Prevent multiple votes

    setPriceSentiment((prev) => ({
      ...prev,
      [vote === "over" ? "overVotes" : "underVotes"]: prev[vote === "over" ? "overVotes" : "underVotes"] + 1,
    }))
    setUserPriceVote(vote)
    console.log(`Voted ${vote} on price for post ${post.id}`)
  }

  const vibeCategories = [
    { key: "tacoTrucks" as const, emoji: "🌮", label: "Taco Trucks", count: vibes.tacoTrucks },
    { key: "publicTransit" as const, emoji: "🚇", label: "Public Transit", count: vibes.publicTransit },
    { key: "noise" as const, emoji: "🎶", label: "Noise", count: vibes.noise },
    { key: "schools" as const, emoji: "🏫", label: "Schools", count: vibes.schools },
    { key: "restaurants" as const, emoji: "🍷", label: "Restaurants", count: vibes.restaurants },
    { key: "dogFriendly" as const, emoji: "🐕", label: "Dog-friendly", count: vibes.dogFriendly },
    { key: "safety" as const, emoji: "🔒", label: "Safety", count: vibes.safety },
    { key: "nightlife" as const, emoji: "🌙", label: "Nightlife", count: vibes.nightlife },
    ...customVibes,
  ]

  const totalPriceVotes = priceSentiment.overVotes + priceSentiment.underVotes
  const overPercentage = totalPriceVotes > 0 ? Math.round((priceSentiment.overVotes / totalPriceVotes) * 100) : 50
  const underPercentage = 100 - overPercentage

  return (
    <>
      <Card className="overflow-hidden border-0 shadow-sm">
        {/* User Header */}
        <div className="flex items-center gap-3 p-4 pb-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.user.avatar || "/placeholder.svg"} alt={post.user.name} />
            <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">{post.user.name}</h3>
              <span className="text-muted-foreground text-sm">@{post.user.username}</span>
              {currentGroup ? (
                <Badge variant="secondary" className={`text-xs ${currentGroup.color}`}>
                  {currentGroup.name}
                </Badge>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs bg-transparent"
                  onClick={() => setShowAddToGroup(true)}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add to Group
                </Button>
              )}
            </div>
            <p className="text-muted-foreground text-xs">{post.timeAgo}</p>
          </div>
        </div>

        {/* House Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={post.house.image || "/placeholder.svg"}
            alt={post.house.address}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4">
            <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
              <span className="font-bold text-lg text-green-600">{post.house.price}</span>
            </div>
          </div>
        </div>

        <CardContent className="p-4">
          {/* House Details */}
          <div className="mb-3">
            <h4 className="font-semibold text-base mb-1 text-balance">{post.house.address}</h4>
            <div className="flex items-center gap-4 text-muted-foreground text-sm">
              <div className="flex items-center gap-1">
                <Bed className="h-4 w-4" />
                <span>{post.house.beds} beds</span>
              </div>
              <div className="flex items-center gap-1">
                <Bath className="h-4 w-4" />
                <span>{post.house.baths} baths</span>
              </div>
              <div className="flex items-center gap-1">
                <Square className="h-4 w-4" />
                <span>{post.house.sqft.toLocaleString()} sqft</span>
              </div>
            </div>
          </div>

          {/* Broker Report Card */}
          {post.broker && (
            <div className="mb-4">
              <BrokerReportCard broker={post.broker} />
            </div>
          )}

          {/* Tags Display */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {post.tags.map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Price Sentiment Leaderboard */}
          <div className="mb-4 p-3 bg-gradient-to-r from-green-50 to-red-50 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-sm font-medium text-foreground">Price Check</h5>
              <span className="text-xs text-muted-foreground">{totalPriceVotes} votes</span>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 bg-white rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-500"
                  style={{ width: `${underPercentage}%` }}
                />
              </div>
              <span className="text-xs font-medium text-muted-foreground min-w-[3rem] text-center">
                {underPercentage}% | {overPercentage}%
              </span>
              <div className="flex-1 bg-white rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-500"
                  style={{ width: `${overPercentage}%` }}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className={`flex-1 h-8 text-xs transition-all duration-200 ${
                  userPriceVote === "under"
                    ? "bg-red-100 text-red-700 border-red-300"
                    : "hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                }`}
                onClick={() => handlePriceVote("under")}
                disabled={userPriceVote !== null}
              >
                📉 Too High ({priceSentiment.underVotes})
              </Button>
              <Button
                variant="outline"
                size="sm"
                className={`flex-1 h-8 text-xs transition-all duration-200 ${
                  userPriceVote === "over"
                    ? "bg-green-100 text-green-700 border-green-300"
                    : "hover:bg-green-50 hover:text-green-600 hover:border-green-200"
                }`}
                onClick={() => handlePriceVote("over")}
                disabled={userPriceVote !== null}
              >
                📈 Fair Price ({priceSentiment.overVotes})
              </Button>
            </div>
          </div>

          {/* Caption */}
          <p className="text-sm mb-4 text-pretty leading-relaxed">{post.caption}</p>

          <div className="mb-4 p-3 bg-muted/30 rounded-lg">
            <h5 className="text-sm font-medium mb-2 text-muted-foreground">Neighborhood Vibes</h5>
            <div className="grid grid-cols-2 gap-2 relative">
              {vibeCategories.map((vibe) => (
                <Button
                  key={vibe.key}
                  variant="ghost"
                  size="sm"
                  className={`h-auto p-2 justify-start text-left transition-all duration-200 ${
                    userVotes.has(vibe.key)
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "hover:bg-muted/50"
                  }`}
                  onClick={() => handleVibeVote(vibe.key)}
                  disabled={userVotes.has(vibe.key)}
                >
                  <span className="text-base mr-2">{vibe.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{vibe.label}</div>
                    <div className="text-xs text-muted-foreground">
                      ({vibe.count}
                      {vibe.key === "noise" && vibe.count > 0 ? ", mostly negative" : ""})
                    </div>
                  </div>
                </Button>
              ))}
              
              {/* Add Vibe Button */}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-2 justify-center text-center transition-all duration-200 hover:bg-muted/50 border border-dashed border-muted-foreground/30 hover:border-muted-foreground/50"
                onClick={() => setShowAddVibe(true)}
              >
                <div className="flex flex-col items-center">
                  <Plus className="h-4 w-4 text-muted-foreground mb-1" />
                  <div className="text-xs font-medium text-muted-foreground">Add Vibe</div>
                </div>
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                className={`h-8 px-2 transition-all duration-200 ${
                  isLiked ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-red-500"
                }`}
                onClick={handleLike}
              >
                <Heart
                  className={`h-5 w-5 mr-1 transition-all duration-200 ${isLiked ? "fill-red-500 scale-110" : ""}`}
                />
                <span className="text-sm font-medium">{likeCount}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowComments(true)}
              >
                <MessageCircle className="h-5 w-5 mr-1" />
                <span className="text-sm font-medium">{commentCount}</span>
              </Button>
            </div>
            <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground hover:text-foreground">
              <Share className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <CommentsDialog
        open={showComments}
        onOpenChange={setShowComments}
        postId={post.id}
        onCommentAdded={handleCommentAdded}
      />

      {/* AddToGroupDialog */}
      <AddToGroupDialog
        open={showAddToGroup}
        onOpenChange={setShowAddToGroup}
        postId={post.id}
        onGroupAssigned={handleGroupAssigned}
      />

      {/* Add Vibe Dialog */}
      <Dialog open={showAddVibe} onOpenChange={setShowAddVibe}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Neighborhood Vibe</DialogTitle>
          </DialogHeader>
          <AddVibeForm
            onAddVibe={(emoji, label) => {
              const newVibe = {
                key: `custom_${Date.now()}`,
                emoji,
                label,
                count: 0,
              }
              setCustomVibes(prev => [...prev, newVibe])
              setShowAddVibe(false)
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

// Add Vibe Form Component
function AddVibeForm({ onAddVibe }: { onAddVibe: (emoji: string, label: string) => void }) {
  const [emoji, setEmoji] = useState("")
  const [label, setLabel] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (emoji && label) {
      onAddVibe(emoji, label)
      setEmoji("")
      setLabel("")
    }
  }

  const popularEmojis = ["🌳", "🏃", "🚗", "🍕", "☕", "🏖️", "🎭", "🏪", "🚲", "🌱"]

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="emoji">Emoji</Label>
        <div className="flex items-center gap-2">
          <Input
            id="emoji"
            placeholder="🌳"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            className="w-16 text-center text-xl"
            maxLength={2}
          />
          <div className="flex gap-1 flex-wrap">
            {popularEmojis.map((em) => (
              <button
                key={em}
                type="button"
                className="text-lg hover:bg-muted rounded p-1 transition-colors"
                onClick={() => setEmoji(em)}
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="label">Label</Label>
        <Input
          id="label"
          placeholder="e.g., Parks, Coffee Shops, Running Routes"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="button" variant="outline" onClick={() => onAddVibe("", "")} className="flex-1">
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!emoji || !label}
          className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
        >
          Add Vibe
        </Button>
      </div>
    </form>
  )
}
