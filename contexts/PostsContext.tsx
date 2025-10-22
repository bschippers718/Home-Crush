"use client"

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'

export interface Post {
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
    lotSize?: string
    yearBuilt?: string
    propertyType?: string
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
  tags: string[]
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

interface PostsContextType {
  posts: Post[]
  addPost: (post: Omit<Post, 'id' | 'likes' | 'comments' | 'timeAgo'>) => void
}

const PostsContext = createContext<PostsContextType | undefined>(undefined)

export function PostsProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    // Initialize with mock data on client side
    const initialPosts = [
    {
      id: "1",
      user: {
        name: "Sarah Chen",
        avatar: "/woman-profile.png",
        username: "sarahc",
      },
      house: {
        image: "/modern-house-exterior.png",
        price: "$2,850,000",
        address: "1234 Maple Street, Beverly Hills, CA",
        beds: 4,
        baths: 3,
        sqft: 2800,
      },
      broker: {
        name: "Sarah Johnson",
        marketDate: "2024-01-15",
        askingPrice: "$2,850,000",
        performanceScore: 89,
        salesHistory: {
          totalSales: 47,
          averageDaysOnMarket: 23,
          averageSalePriceVsAsking: 98.5,
          successRate: 89
        }
      },
      caption: "Obsessed with this mid-century modern gem! The clean lines and that gorgeous pool area are absolutely stunning.",
      likes: 127,
      comments: 23,
      timeAgo: "2h",
      group: {
        id: "dream-homes",
        name: "Dream Homes",
        color: "bg-purple-100 text-purple-800",
      },
      tags: ["modern", "luxury", "pool", "midcentury"],
      vibes: {
        tacoTrucks: 3,
        publicTransit: 8,
        noise: 12,
        schools: 24,
        restaurants: 31,
        dogFriendly: 18,
        safety: 42,
        nightlife: 15,
      },
      priceSentiment: {
        overVotes: 23,
        underVotes: 67,
      },
    },
    {
      id: "2",
      user: {
        name: "Alex Rivera",
        avatar: "/man-profile.png",
        username: "alexr",
      },
      house: {
        image: "/craftsman-bungalow-with-front-garden.jpg",
        price: "$3,450,000",
        address: "46 Willow Place, Brooklyn Heights, NY 11201",
        beds: 5,
        baths: 2,
        sqft: 2900,
      },
      broker: {
        name: "Michael Chen",
        marketDate: "2024-01-10",
        askingPrice: "$3,450,000",
        performanceScore: 94,
        salesHistory: {
          totalSales: 32,
          averageDaysOnMarket: 18,
          averageSalePriceVsAsking: 102.3,
          successRate: 94
        }
      },
      caption: "This Brooklyn Heights townhouse is absolutely stunning! The historic charm mixed with modern updates is exactly what I've been looking for. That garden space is a dream come true in NYC 🌿",
      likes: 89,
      comments: 15,
      timeAgo: "4h",
      group: {
        id: "dream-homes",
        name: "Dream Homes",
        color: "bg-purple-100 text-purple-800",
      },
      tags: ["townhouse", "historic", "garden", "brooklyn-heights"],
      vibes: {
        tacoTrucks: 15,
        publicTransit: 45,
        noise: 8,
        schools: 38,
        restaurants: 52,
        dogFriendly: 28,
        safety: 67,
        nightlife: 22,
      },
      priceSentiment: {
        overVotes: 12,
        underVotes: 43,
      },
    },
    {
      id: "3",
      user: {
        name: "Maya Patel",
        avatar: "/woman-profile.png",
        username: "mayap",
      },
      house: {
        image: "/modern-house-exterior.png",
        price: "$5,625,000",
        address: "50 Bridge Park Drive #24A, Brooklyn Heights, NY 11201",
        beds: 4,
        baths: 4,
        sqft: 2439,
      },
      caption: "Okay, this is INSANE. 4 bed/3.5 bath with that view of the Brooklyn Bridge? The amenities in this building are next level. If I had $5.6M lying around... 😅",
      likes: 156,
      comments: 28,
      timeAgo: "6h",
      group: {
        id: "luxury",
        name: "Luxury Listings",
        color: "bg-pink-100 text-pink-800",
      },
      tags: ["luxury", "waterfront", "amenities", "bridge-view"],
      vibes: {
        tacoTrucks: 8,
        publicTransit: 62,
        noise: 5,
        schools: 41,
        restaurants: 67,
        dogFriendly: 35,
        safety: 78,
        nightlife: 45,
      },
      priceSentiment: {
        overVotes: 8,
        underVotes: 67,
      },
    },
    {
      id: "4",
      user: {
        name: "Jake Thompson",
        avatar: "/man-profile.png",
        username: "jaket",
      },
      house: {
        image: "/mediterranean-villa-with-pool.png",
        price: "$1,325,000",
        address: "111 Hicks Street #5QR, Brooklyn Heights, NY 11201",
        beds: 2,
        baths: 2,
        sqft: 1200,
      },
      caption: "Finally found something in Brooklyn Heights that doesn't break the bank! 2BR/2BA co-op with great light. The neighborhood is unbeatable - so close to everything but still feels residential.",
      likes: 67,
      comments: 12,
      timeAgo: "8h",
      group: {
        id: "affordable",
        name: "Affordable Gems",
        color: "bg-yellow-100 text-yellow-800",
      },
      tags: ["affordable", "coop", "light", "brooklyn-heights"],
      vibes: {
        tacoTrucks: 12,
        publicTransit: 58,
        noise: 15,
        schools: 35,
        restaurants: 48,
        dogFriendly: 22,
        safety: 72,
        nightlife: 18,
      },
      priceSentiment: {
        overVotes: 23,
        underVotes: 31,
      },
    },
    // Add more mock posts here...
  ]
    setPosts(initialPosts)
  }, [])

  const addPost = (newPost: Omit<Post, 'id' | 'likes' | 'comments' | 'timeAgo'>) => {
    console.log("Context: Adding new post:", newPost)
    const post: Post = {
      ...newPost,
      id: Date.now().toString(),
      likes: 0,
      comments: 0,
      timeAgo: "now",
    }
    console.log("Context: Created post object:", post)
    setPosts(prev => {
      const newPosts = [post, ...prev]
      console.log("Context: Updated posts array:", newPosts)
      return newPosts
    })
  }

  return (
    <PostsContext.Provider value={{ posts, addPost }}>
      {children}
    </PostsContext.Provider>
  )
}

export function usePosts() {
  const context = useContext(PostsContext)
  if (context === undefined) {
    throw new Error('usePosts must be used within a PostsProvider')
  }
  return context
}
