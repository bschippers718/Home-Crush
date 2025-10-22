"use client"

import { HousePost } from "@/components/house-post"
import { usePosts } from "@/contexts/PostsContext"

export function Feed() {
  const { posts } = usePosts()
  
  console.log("Feed: Rendering with posts:", posts.length, "posts")
  console.log("Feed: Posts data:", posts)
  
  return (
    <div className="space-y-8">
      {posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No posts yet. Be the first to share a House Crush!</p>
        </div>
      ) : (
        <>
          <div className="text-sm text-muted-foreground mb-4">
            Showing {posts.length} post{posts.length !== 1 ? 's' : ''}
          </div>
          {posts.map((post, index) => (
            <div key={post.id} className="relative">
              {index === 0 && (
                <div className="absolute -top-2 -left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full z-10">
                  NEW
                </div>
              )}
              <HousePost post={post} />
            </div>
          ))}
        </>
      )}
    </div>
  )
}