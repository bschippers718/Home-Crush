"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Link, Bed, Bath, Square, Loader2, Users, Plus, X, Hash } from "lucide-react"
import { CreateGroupDialog } from "./create-group-dialog"
import { usePosts } from "@/contexts/PostsContext"

interface CreatePostDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const INITIAL_GROUPS = [
  { id: "dream-homes", name: "Dream Homes", color: "bg-purple-100 text-purple-800" },
  { id: "investment", name: "Investment Properties", color: "bg-green-100 text-green-800" },
  { id: "vacation", name: "Vacation Spots", color: "bg-blue-100 text-blue-800" },
  { id: "unique", name: "Unique Finds", color: "bg-orange-100 text-orange-800" },
  { id: "affordable", name: "Affordable Gems", color: "bg-yellow-100 text-yellow-800" },
  { id: "luxury", name: "Luxury Listings", color: "bg-pink-100 text-pink-800" },
]

export function CreatePostDialog({ open, onOpenChange }: CreatePostDialogProps) {
  const { addPost } = usePosts()
  const [customGroups, setCustomGroups] = useState<Array<{ id: string; name: string; color: string }>>([])
  const [showCreateGroup, setShowCreateGroup] = useState(false)

  const [formData, setFormData] = useState({
    zillowUrl: "",
    caption: "",
    groupId: "",
    tags: [] as string[], // Added tags array to form data
    brokerName: "",
    marketDate: "",
    askingPrice: "",
  })

  const [tagInput, setTagInput] = useState("") // Added tag input state

  const [extractedData, setExtractedData] = useState<{
    image: string
    price: string
    address: string
    beds: string
    baths: string
    sqft: string
    lotSize?: string
    yearBuilt?: string
    propertyType?: string
  } | null>(null)

  const [isExtracting, setIsExtracting] = useState(false)
  const [extractError, setExtractError] = useState("")

  // Broker performance scoring function
  const calculateBrokerScore = (brokerName: string): { performanceScore: number; salesHistory: any } => {
    // Mock broker performance data - in a real app, this would come from a database
    const mockBrokerData: Record<string, any> = {
      "sarah johnson": {
        totalSales: 47,
        averageDaysOnMarket: 23,
        averageSalePriceVsAsking: 98.5,
        successRate: 89
      },
      "michael chen": {
        totalSales: 32,
        averageDaysOnMarket: 18,
        averageSalePriceVsAsking: 102.3,
        successRate: 94
      },
      "jennifer smith": {
        totalSales: 28,
        averageDaysOnMarket: 31,
        averageSalePriceVsAsking: 95.2,
        successRate: 76
      },
      "david rodriguez": {
        totalSales: 41,
        averageDaysOnMarket: 26,
        averageSalePriceVsAsking: 99.1,
        successRate: 87
      },
      "lisa wang": {
        totalSales: 35,
        averageDaysOnMarket: 19,
        averageSalePriceVsAsking: 101.8,
        successRate: 92
      }
    }

    const brokerKey = brokerName.toLowerCase()
    const data = mockBrokerData[brokerKey] || {
      totalSales: Math.floor(Math.random() * 50) + 10,
      averageDaysOnMarket: Math.floor(Math.random() * 40) + 15,
      averageSalePriceVsAsking: 95 + Math.random() * 10,
      successRate: 70 + Math.random() * 25
    }

    // Calculate performance score (0-100)
    const daysScore = Math.max(0, 100 - (data.averageDaysOnMarket - 10) * 2) // Lower days = higher score
    const priceScore = Math.min(100, data.averageSalePriceVsAsking * 0.8) // Higher sale vs asking = higher score
    const successScore = data.successRate
    const volumeScore = Math.min(100, data.totalSales * 2) // More sales = higher score

    const performanceScore = Math.round((daysScore + priceScore + successScore + volumeScore) / 4)

    return {
      performanceScore,
      salesHistory: data
    }
  }

  const extractHouseData = async (url: string) => {
    console.log("Starting extraction for URL:", url)
    setIsExtracting(true)
    setExtractError("")

    try {
      console.log("Form: Making API request to /api/extract with URL:", url)
      
      // Add a timeout to prevent infinite spinning
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout
      
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      })
      
      clearTimeout(timeoutId)

      console.log("Form: API response status:", res.status, res.ok)
      
      if (!res.ok) {
        const errorText = await res.text()
        console.error("Form: API error response:", errorText)
        throw new Error(`Extractor failed (${res.status}): ${errorText}`)
      }

      const data: {
        image: string | null
        price: string | null
        address: string | null
        beds: string | null
        baths: string | null
        sqft: string | null
      } = await res.json()

      console.log("Form: API response data:", data)
      console.log("Form: Address value:", JSON.stringify(data.address))
      console.log("Form: Price value:", JSON.stringify(data.price))
      console.log("Form: Beds value:", JSON.stringify(data.beds))
      console.log("Form: Baths value:", JSON.stringify(data.baths))
      console.log("Form: Sqft value:", JSON.stringify(data.sqft))
      console.log("Form: Full response object:", JSON.stringify(data, null, 2))

           // Check if all data is null (unknown property)
           if (!data.address && !data.price && !data.beds && !data.baths && !data.sqft) {
             console.log("Form: All data is null, property not found")
             throw new Error("Could not extract property data. This property may not be available.")
           }

           if (!data.address) {
             console.error("Form: No address found:", data.address)
             throw new Error("Could not extract address from page")
           }

      const normalized = {
        image: data.image || "/placeholder.jpg",
        price: data.price?.replace(/[^\d$,\.]/g, "") || "",
        address: data.address,
        beds: data.beds || "",
        baths: data.baths || "",
        sqft: data.sqft ? data.sqft.replace(/,/g, "") : "",
      }

      console.log("Extractor response:", data)
      setExtractedData(normalized)
    } catch (error) {
      console.error("Form: Extraction error:", error)
      console.error("Form: Error message:", error instanceof Error ? error.message : String(error))
      
      if (error instanceof Error && error.name === 'AbortError') {
        setExtractError("Request timed out. Please try again.")
           } else {
             setExtractError("Failed to extract house data. Please check the StreetEasy URL.")
           }
    } finally {
      setIsExtracting(false)
    }
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    console.log("Form: URL changed to:", url)
    setFormData((prev) => ({ ...prev, zillowUrl: url }))

    // Auto-extract if it looks like a valid StreetEasy URL
    if (url.includes("streeteasy.com") && url.startsWith("http")) {
      console.log("Form: Detected valid StreetEasy URL, starting extraction:", url)
      setExtractError("")
      extractHouseData(url)
    } else {
      console.log("Form: Not a valid StreetEasy URL, clearing data")
      setExtractedData(null)
      setExtractError("")
    }
  }


  const handleCreateGroup = (newGroup: { name: string; color: string }) => {
    const group = {
      id: `custom-${Date.now()}`,
      name: newGroup.name,
      color: newGroup.color,
    }
    setCustomGroups((prev) => [...prev, group])
    setFormData((prev) => ({ ...prev, groupId: group.id }))
    setShowCreateGroup(false)
  }

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim().toLowerCase().replace(/^#/, "")
    if (trimmedTag && !formData.tags.includes(trimmedTag) && formData.tags.length < 5) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, trimmedTag] }))
      setTagInput("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((tag) => tag !== tagToRemove) }))
  }

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addTag(tagInput)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log("Form submitted!")
    console.log("Extracted data:", extractedData)
    console.log("Form data:", formData)
    
    if (!extractedData) {
      console.error("No extracted data available")
      alert("Please wait for the house data to be extracted first.")
      return
    }

    const selectedGroup = [...INITIAL_GROUPS, ...customGroups].find((g) => g.id === formData.groupId)
    
    // Calculate broker performance if broker info is provided
    let brokerData = undefined
    if (formData.brokerName.trim()) {
      const brokerScore = calculateBrokerScore(formData.brokerName)
      brokerData = {
        name: formData.brokerName,
        marketDate: formData.marketDate,
        askingPrice: formData.askingPrice,
        performanceScore: brokerScore.performanceScore,
        salesHistory: brokerScore.salesHistory,
      }
    }
    
    // Create the new post with all required fields
    const newPost = {
      user: {
        name: "You", // Current user
        avatar: "/placeholder-user.jpg",
        username: "you",
      },
      house: {
        image: extractedData.image,
        price: extractedData.price,
        address: extractedData.address,
        beds: parseInt(extractedData.beds),
        baths: parseInt(extractedData.baths),
        sqft: parseInt(extractedData.sqft.replace(/,/g, '')),
        lotSize: extractedData.lotSize,
        yearBuilt: extractedData.yearBuilt,
        propertyType: extractedData.propertyType,
      },
      broker: brokerData,
      caption: formData.caption,
      group: selectedGroup,
      tags: formData.tags,
      vibes: {
        tacoTrucks: Math.floor(Math.random() * 50),
        publicTransit: Math.floor(Math.random() * 50),
        noise: Math.floor(Math.random() * 50),
        schools: Math.floor(Math.random() * 50),
        restaurants: Math.floor(Math.random() * 50),
        dogFriendly: Math.floor(Math.random() * 50),
        safety: Math.floor(Math.random() * 50),
        nightlife: Math.floor(Math.random() * 50),
      },
      priceSentiment: {
        overVotes: Math.floor(Math.random() * 100),
        underVotes: Math.floor(Math.random() * 100),
      },
    }

    console.log("Creating post:", newPost)
    try {
      addPost(newPost)
      console.log("✅ Post added successfully!")
      // Show success message
      alert("🎉 House Crush shared successfully!")
    } catch (error) {
      console.error("❌ Error adding post:", error)
      alert("❌ Error sharing your House Crush. Please try again.")
    }
    
    // Reset form and close dialog
    onOpenChange(false)
    setFormData({
      zillowUrl: "",
      caption: "",
      groupId: "",
      tags: [],
      brokerName: "",
      marketDate: "",
      askingPrice: "",
    })
    setTagInput("")
    setExtractedData(null)
    setExtractError("")
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Share Your House Crush</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="zillowUrl">Property Link</Label>
              <div className="relative">
                <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="zillowUrl"
                  placeholder="https://streeteasy.com/sale/..."
                  value={formData.zillowUrl}
                  onChange={handleUrlChange}
                  className="pl-10"
                  required
                />
              </div>
              {extractError && <p className="text-sm text-red-500">{extractError}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="group">Add to Group</Label>
              <Select
                value={formData.groupId}
                onValueChange={(value) => {
                  if (value === "create-new") {
                    setShowCreateGroup(true)
                  } else {
                    setFormData((prev) => ({ ...prev, groupId: value }))
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Choose a group (optional)" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {INITIAL_GROUPS.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${group.color.split(" ")[0]}`} />
                        {group.name}
                      </div>
                    </SelectItem>
                  ))}
                  {customGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${group.color.split(" ")[0]}`} />
                        {group.name}
                      </div>
                    </SelectItem>
                  ))}
                  <SelectItem value="create-new">
                    <div className="flex items-center gap-2 text-blue-600">
                      <Plus className="h-3 w-3" />
                      Create New Group
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isExtracting && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
                  <p className="text-blue-700">Extracting house details from StreetEasy...</p>
                </CardContent>
              </Card>
            )}


            {extractedData && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img
                      src={extractedData.image || "/placeholder.svg"}
                      alt="House preview"
                      className="w-24 h-24 object-cover rounded-lg"
                      onError={(e) => {
                        // Fallback to placeholder if image fails to load
                        const target = e.target as HTMLImageElement
                        if (target.src !== "/placeholder.svg") {
                          target.src = "/placeholder.svg"
                        }
                      }}
                    />
                    <div className="flex-1 space-y-2">
                      <h3 className="font-semibold text-green-800">{extractedData.price}</h3>
                      <p className="text-sm text-green-700">{extractedData.address}</p>
                      <div className="flex gap-4 text-sm text-green-600">
                        <span className="flex items-center gap-1">
                          <Bed className="h-3 w-3" />
                          {extractedData.beds || "?"} beds
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3 w-3" />
                          {extractedData.baths || "?"} baths
                        </span>
                        <span className="flex items-center gap-1">
                          <Square className="h-3 w-3" />
                          {extractedData.sqft || "?"} sqft
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Broker Information Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                <h3 className="text-lg font-semibold">Broker Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brokerName">Broker Name</Label>
                  <Input
                    id="brokerName"
                    placeholder="e.g., Sarah Johnson"
                    value={formData.brokerName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, brokerName: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="marketDate">Market Date</Label>
                  <Input
                    id="marketDate"
                    type="date"
                    value={formData.marketDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, marketDate: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="askingPrice">Asking Price</Label>
                  <Input
                    id="askingPrice"
                    placeholder="e.g., $2,850,000"
                    value={formData.askingPrice}
                    onChange={(e) => setFormData((prev) => ({ ...prev, askingPrice: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (optional)</Label>
              <div className="space-y-2">
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="tags"
                    placeholder="Add tags (press Enter or comma to add)"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagInputKeyDown}
                    className="pl-10"
                    disabled={formData.tags.length >= 5}
                  />
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        #{tag}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 ml-1 hover:bg-transparent"
                          onClick={() => removeTag(tag)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {formData.tags.length}/5 tags • Popular: modern, luxury, cozy, investment, waterfront
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="caption">Caption</Label>
              <Textarea
                id="caption"
                placeholder="Tell us why you love this house..."
                value={formData.caption}
                onChange={(e) => setFormData((prev) => ({ ...prev, caption: e.target.value }))}
                className="min-h-[100px] resize-none"
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!extractedData || isExtracting}
                className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 disabled:opacity-50"
              >
                Share House Crush
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <CreateGroupDialog open={showCreateGroup} onOpenChange={setShowCreateGroup} onCreateGroup={handleCreateGroup} />
    </>
  )
}
