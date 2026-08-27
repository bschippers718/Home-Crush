"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ImagePlus, Loader2, MapPin, Upload } from "lucide-react"
import { useAuth, useClerk } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PLACE_TAGS } from "@/lib/types"

function FindFields({
  busy,
  message,
  onSubmit,
}: {
  busy: boolean
  message?: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  const [tags, setTags] = useState<string[]>([])
  const [tagError, setTagError] = useState(false)
  const [previews, setPreviews] = useState<string[]>([])

  useEffect(() => {
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [previews])

  return (
    <form
      onSubmit={(event) => {
        if (!tags.length) {
          event.preventDefault()
          setTagError(true)
          return
        }
        onSubmit(event)
      }}
      className="space-y-7"
    >
      <div>
        <Label htmlFor="photos" className="mb-2 text-xs uppercase tracking-[0.13em]">Photos</Label>
        <label htmlFor="photos" className="grid min-h-56 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-black/25 bg-white/25 transition hover:bg-white/50">
          {previews.length ? (
            <span className="grid h-56 w-full grid-cols-3 gap-1">
              {previews.slice(0, 5).map((preview, index) => (
                // Blob previews are local browser resources and cannot use next/image.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={preview} src={preview} alt={`Selected photo ${index + 1}`} className="h-full w-full min-w-0 object-cover" />
              ))}
            </span>
          ) : <span className="text-center">
            <ImagePlus className="mx-auto mb-3 size-7 text-[#a65030]" />
            <span className="block font-medium">Drop in up to five photos</span>
            <span className="mt-1 block text-xs text-[#77776d]">JPG, PNG, or WebP · 10 MB each</span>
          </span>}
        </label>
        <Input
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          required
          className="sr-only"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []).slice(0, 5)
            setPreviews(files.map((file) => URL.createObjectURL(file)))
          }}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="title">Give this place a name</Label>
          <Input id="title" name="title" autoComplete="off" required maxLength={100} placeholder="The house under the old oak" className="mt-2 h-12 bg-white/35 text-base" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="story">Tell the short story</Label>
          <Textarea id="story" name="story" required minLength={30} maxLength={1200} placeholder="What stopped you? What detail stayed with you?" className="mt-2 min-h-40 bg-white/35 text-base" />
        </div>
        <div className="sm:col-span-2">
          <Label>What kind of find is it?</Label>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLACE_TAGS.map((tag) => (
              <label htmlFor={`tag-${tag.replaceAll(/[^a-zA-Z0-9]/g, "-")}`} key={tag} className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs font-medium transition ${tags.includes(tag) ? "border-[#272b24] bg-[#272b24] text-white" : "border-black/15"}`}>
                <input
                  id={`tag-${tag.replaceAll(/[^a-zA-Z0-9]/g, "-")}`}
                  type="checkbox"
                  name="tags"
                  value={tag}
                  className="sr-only"
                  onChange={(event) => {
                    setTagError(false)
                    setTags((current) => event.target.checked ? [...current, tag] : current.filter((item) => item !== tag))
                  }}
                />
                {tag}
              </label>
            ))}
          </div>
          {tagError && <p className="mt-2 text-xs font-medium text-[#a65030]">Choose at least one tag.</p>}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="location">Town or city</Label>
          <Input id="location" name="location" autoComplete="address-level2" required placeholder="Blue Hill, Maine" className="mt-2 h-12 bg-white/35" />
          <p className="mt-2 text-xs text-[#77776d]">Used to place your find approximately on the map.</p>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="address">Address <span className="font-normal text-[#77776d]">(optional)</span></Label>
          <div className="relative mt-2">
            <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#77776d]" />
            <Input id="address" name="address" autoComplete="street-address" placeholder="Street, city, state, ZIP" className="h-12 bg-white/35 pl-10" />
          </div>
          <p className="mt-2 text-xs text-[#77776d]">Only share an address you have permission to publish. You can leave this blank.</p>
        </div>
      </div>

      {message && <p className="rounded-xl bg-[#e2dfd3] p-4 text-sm">{message}</p>}
      <Button type="submit" size="lg" disabled={busy} className="w-full rounded-full sm:w-auto">
        {busy ? <Loader2 className="animate-spin" /> : <Upload />}
        Publish this find
      </Button>
    </form>
  )
}

function DemoPostForm() {
  const [message, setMessage] = useState<string>()
  return (
    <FindFields
      busy={false}
      message={message}
      onSubmit={(event) => {
        event.preventDefault()
        setMessage("Demo mode keeps this preview local. Add Clerk and Supabase keys to publish community finds.")
      }}
    />
  )
}

function ClerkPostForm() {
  const { isSignedIn } = useAuth()
  const { openSignIn } = useClerk()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!isSignedIn) {
      openSignIn()
      return
    }
    setBusy(true)
    setMessage(undefined)
    const response = await fetch("/api/places", { method: "POST", body: new FormData(form) })
    const result = (await response.json()) as { error?: string; id?: string }
    setBusy(false)
    if (response.ok && result.id) {
      router.push(`/place/${result.id}`)
      return
    }
    setMessage(result.error ?? "Could not publish this find.")
  }

  return <FindFields busy={busy} message={message} onSubmit={submit} />
}

export function PostForm({ authEnabled }: { authEnabled: boolean }) {
  return authEnabled ? <ClerkPostForm /> : <DemoPostForm />
}
