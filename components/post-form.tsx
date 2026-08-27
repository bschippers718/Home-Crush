"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ExternalLink, ImagePlus, Loader2, MapPin, Upload } from "lucide-react"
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
        <Label htmlFor="zillowUrl" className="text-[9px] uppercase tracking-[0.12em] text-[#d6ff3c]">Zillow listing URL / required</Label>
        <div className="relative mt-2">
          <ExternalLink className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6f6f74]" />
          <Input
            id="zillowUrl"
            name="zillowUrl"
            type="url"
            required
            pattern="https://(www\.)?zillow\.com/.*"
            placeholder="https://www.zillow.com/homedetails/..."
            className="h-12 border-[#2a2a2c] bg-[#0d0d0f] pl-10 text-xs"
          />
        </div>
        <p className="mt-2 text-[9px] uppercase leading-relaxed tracking-[0.08em] text-[#6f6f74]">Haunt stores this outbound link. It never fetches or scrapes the Zillow page.</p>
      </div>
      <div>
        <Label htmlFor="photos" className="mb-2 text-[9px] uppercase tracking-[0.12em] text-[#d6ff3c]">Your photos / required</Label>
        <label htmlFor="photos" className="grid min-h-56 cursor-pointer place-items-center overflow-hidden border border-dashed border-[#3a3a3d] bg-[#0d0d0f] transition hover:border-[#d6ff3c]">
          {previews.length ? (
            <span className="grid h-56 w-full grid-cols-3 gap-1">
              {previews.slice(0, 5).map((preview, index) => (
                // Blob previews are local browser resources and cannot use next/image.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={preview} src={preview} alt={`Selected photo ${index + 1}`} className="h-full w-full min-w-0 object-cover" />
              ))}
            </span>
          ) : <span className="text-center">
            <ImagePlus className="mx-auto mb-3 size-7 text-[#d6ff3c]" />
            <span className="block text-xs font-medium uppercase">Add up to five original photos</span>
            <span className="mt-1 block text-[9px] uppercase tracking-[0.08em] text-[#6f6f74]">JPG / PNG / WebP / 10 MB max</span>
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
          <Label htmlFor="title" className="text-[9px] uppercase tracking-[0.1em]">Pin title</Label>
          <Input id="title" name="title" autoComplete="off" required maxLength={100} placeholder="THE HOUSE UNDER THE OLD OAK" className="mt-2 h-12 border-[#2a2a2c] bg-[#0d0d0f] text-xs" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="story" className="text-[9px] uppercase tracking-[0.1em]">Why it haunts you</Label>
          <Textarea id="story" name="story" required minLength={30} maxLength={1200} placeholder="WHAT STUCK. KEEP IT SHORT." className="mt-2 min-h-36 border-[#2a2a2c] bg-[#0d0d0f] text-xs" />
        </div>
        <div className="sm:col-span-2">
          <Label className="text-[9px] uppercase tracking-[0.1em]">Signal tags</Label>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLACE_TAGS.map((tag) => (
              <label htmlFor={`tag-${tag.replaceAll(/[^a-zA-Z0-9]/g, "-")}`} key={tag} className={`cursor-pointer border px-3 py-2 text-[9px] font-medium uppercase tracking-[0.08em] transition ${tags.includes(tag) ? "border-[#d6ff3c] bg-[#d6ff3c] text-[#070708]" : "border-[#2a2a2c] text-[#8f8f94]"}`}>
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
          {tagError && <p className="mt-2 text-[9px] font-medium uppercase text-[#d6ff3c]">Choose at least one tag.</p>}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="location" className="text-[9px] uppercase tracking-[0.1em]">Town / city</Label>
          <Input id="location" name="location" autoComplete="address-level2" required placeholder="BLUE HILL, MAINE" className="mt-2 h-12 border-[#2a2a2c] bg-[#0d0d0f] text-xs" />
          <p className="mt-2 text-[9px] uppercase tracking-[0.08em] text-[#6f6f74]">Used for approximate map placement.</p>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="address" className="text-[9px] uppercase tracking-[0.1em]">Address / optional if URL contains it</Label>
          <div className="relative mt-2">
            <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6f6f74]" />
            <Input id="address" name="address" autoComplete="street-address" placeholder="STREET / CITY / STATE / ZIP" className="h-12 border-[#2a2a2c] bg-[#0d0d0f] pl-10 text-xs" />
          </div>
          <p className="mt-2 text-[9px] uppercase tracking-[0.08em] text-[#6f6f74]">Only publish an address you have permission to share.</p>
        </div>
      </div>

      {message && <p className="border border-[#2a2a2c] bg-[#0d0d0f] p-4 text-[10px] uppercase tracking-[0.08em]">{message}</p>}
      <Button type="submit" size="lg" disabled={busy} className="w-full bg-[#d6ff3c] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#070708] hover:bg-[#e3ff75] sm:w-auto">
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
