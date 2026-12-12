import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Generated once at build time and served as static PNG files.
export const dynamic = "force-static";

// Avatar only, on a transparent background (no fill behind it).
// scale = how much of the canvas the avatar takes up.
const ICONS = {
  "avatar-192.png": { size: 192, scale: 1 },
  "avatar-512.png": { size: 512, scale: 1 },
  "apple-touch-icon.png": { size: 180, scale: 0.92 },
} as const;

type IconName = keyof typeof ICONS;

export function generateStaticParams() {
  return (Object.keys(ICONS) as IconName[]).map((name) => ({ name }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const config = ICONS[name as IconName];

  if (!config) {
    return new Response("Not found", { status: 404 });
  }

  const logo = await readFile(path.join(process.cwd(), "public", "logo.png"));
  const src = "data:image/png;base64," + logo.toString("base64");
  const avatarSize = Math.round(config.size * config.scale);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={avatarSize} height={avatarSize} alt="" />
      </div>
    ),
    { width: config.size, height: config.size }
  );
}
