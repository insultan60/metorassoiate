/**
 * Public YouTube uploads used on /videos.
 *
 * Metricool publishes the videos to YouTube. The website then reads YouTube's
 * public Atom feed on the server; it never needs a Metricool, Google, or
 * YouTube API credential and never uploads anything back to YouTube.
 */
const YOUTUBE_CHANNEL_ID = "UCeyW4LXM2DU0DEttQ5BOiqA";
export const YOUTUBE_CHANNEL_URL = `https://www.youtube.com/channel/${YOUTUBE_CHANNEL_ID}`;
export const YOUTUBE_CHANNEL_FEED_URL =
  `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

const MAX_VIDEOS = 12;
const REVALIDATE_SECONDS = 60 * 60;

export type YouTubeVideo = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  watchUrl: string;
};

/* A warm server can fall back immediately if a newly-expired feed is down.
   On the hosting platform, Next's persistent Data Cache is the durable copy:
   after a successful fetch it serves the last saved response while a later
   hourly revalidation is retried. */
let lastSuccessfulVideos: YouTubeVideo[] = [];

function decodeXml(value: string): string {
  return value
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/i, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => {
      const number = code.toLowerCase().startsWith("x")
        ? Number.parseInt(code.slice(1), 16)
        : Number.parseInt(code, 10);
      return Number.isFinite(number) ? String.fromCodePoint(number) : "";
    })
    .replace(/<[^>]*>/g, "")
    .trim();
}

function tagValue(xml: string, tag: string): string | null {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeXml(match[1]) : null;
}

function attribute(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, "i"));
  return match ? decodeXml(match[1]) : null;
}

function watchUrlFrom(entry: string, videoId: string): string {
  const links = entry.match(/<link\b[^>]*\/?\s*>/gi) ?? [];
  const alternate = links.find((link) => attribute(link, "rel") === "alternate");
  return (alternate && attribute(alternate, "href")) ?? `https://www.youtube.com/watch?v=${videoId}`;
}

function parsePublicFeed(xml: string): YouTubeVideo[] {
  const byId = new Map<string, YouTubeVideo>();

  for (const match of xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)) {
    const entry = match[1];
    const videoId = tagValue(entry, "yt:videoId")
      ?? tagValue(entry, "id")?.replace(/^yt:video:/, "");
    const title = tagValue(entry, "title");
    const uploadDate = tagValue(entry, "published");

    if (!videoId || !title || !uploadDate || Number.isNaN(Date.parse(uploadDate))) continue;

    const thumbnails = entry.match(/<media:thumbnail\b[^>]*\/?\s*>/gi) ?? [];
    const thumbnailUrl = (thumbnails[0] && attribute(thumbnails[0], "url"))
      ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    const description = tagValue(entry, "media:description")
      ?? `Watch ${title} from Metro Associates.`;

    // Refreshes and title edits update this one record; duplicate cards cannot
    // be created because the public YouTube video ID is the key.
    byId.set(videoId, {
      id: videoId,
      title,
      description,
      thumbnailUrl,
      uploadDate,
      watchUrl: watchUrlFrom(entry, videoId),
    });
  }

  return [...byId.values()]
    .sort((a, b) => Date.parse(b.uploadDate) - Date.parse(a.uploadDate))
    .slice(0, MAX_VIDEOS);
}

/** Latest twelve public uploads, read server-side and cached for one hour. */
export async function listRecentYouTubeVideos(): Promise<YouTubeVideo[]> {
  try {
    const response = await fetch(YOUTUBE_CHANNEL_FEED_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error(`YouTube feed request failed: ${response.status} ${response.statusText}`);
      return lastSuccessfulVideos;
    }

    const videos = parsePublicFeed(await response.text());
    lastSuccessfulVideos = videos;
    return videos;
  } catch (error) {
    // Hosting logs retain the reason without exposing credentials to visitors.
    console.error("YouTube feed request failed", error);
    return lastSuccessfulVideos;
  }
}
