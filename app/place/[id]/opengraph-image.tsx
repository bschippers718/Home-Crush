import { ImageResponse } from "next/og"
import { findPlace } from "@/lib/data"

export const alt = "A place shared on Haunt"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const place = await findPlace(id)
  const line = place?.title || "Signal lost"

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#070708",
          color: "#f2f2f0",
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
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,7,8,.05) 35%, rgba(7,7,8,.96) 100%)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 12, background: "#d6ff3c", display: "flex" }} />
        <div style={{ position: "absolute", left: 52, right: 52, bottom: 42, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 920 }}>
            <div style={{ fontFamily: "monospace", fontSize: 18, letterSpacing: 4, textTransform: "uppercase", color: "#d6ff3c", marginBottom: 18 }}>{`HAUNT / ${place?.source === "seed" ? "EDITORIAL PIN" : "COMMUNITY PIN"} / ZIP ${place?.zip ?? "—"}`}</div>
            <div style={{ fontFamily: "Arial Black", fontSize: 64, fontWeight: 900, lineHeight: .9, letterSpacing: -4, textTransform: "uppercase" }}>{line}</div>
          </div>
          <div style={{ border: "2px solid #d6ff3c", color: "#d6ff3c", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace", fontSize: 18, padding: "18px 20px" }}>{place?.location ?? "UNKNOWN"}</div>
        </div>
      </div>
    ),
    size,
  )
}
