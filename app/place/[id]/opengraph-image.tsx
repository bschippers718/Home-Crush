import { ImageResponse } from "next/og"
import { findPlace } from "@/lib/data"

export const alt = "A place shared on Haunt"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const place = await findPlace(id)
  const line = place?.story.split(/[.!?]/)[0] || "Houses that stay with you"

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#252720",
          color: "#f3efe7",
          overflow: "hidden",
        }}
      >
        {place && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={place.coverUrl}
            alt=""
            width={1200}
            height={630}
            style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }}
          />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,22,18,.05) 25%, rgba(20,22,18,.9) 100%)" }} />
        <div style={{ position: "absolute", left: 58, right: 58, bottom: 48, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 920 }}>
            <div style={{ fontSize: 22, letterSpacing: 5, textTransform: "uppercase", color: "#e6a084", marginBottom: 18 }}>Haunt · Houses that stay with you.</div>
            <div style={{ fontFamily: "Georgia", fontSize: 58, lineHeight: 1.02, letterSpacing: -2 }}>{`${line}.`}</div>
          </div>
          <div style={{ width: 72, height: 72, borderRadius: 999, background: "#f3efe7", color: "#252720", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", fontSize: 42, fontStyle: "italic" }}>H</div>
        </div>
      </div>
    ),
    size,
  )
}
