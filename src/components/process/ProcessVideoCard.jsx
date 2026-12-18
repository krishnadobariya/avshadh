"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";

function toEmbedUrl(url, sourceType) {
  if (!url) return "";
  if (sourceType === "youtube") {
    const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
    if (match?.[1]) {
      return `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
    }
  }
  if (sourceType === "vimeo") {
    const match = url.match(/vimeo\.com\/(\d+)/);
    if (match?.[1]) {
      return `https://player.vimeo.com/video/${match[1]}?autoplay=1`;
    }
  }
  return url;
}

export function ProcessVideoCard({ video }) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = toEmbedUrl(video.video_url, video.source_type);

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-video bg-stone-900">
        {playing ? (
          video.source_type === "upload" ? (
            <video
              src={video.video_url}
              controls
              autoPlay
              preload="none"
              className="h-full w-full object-cover"
            />
          ) : (
            <iframe
              src={embedUrl}
              title={video.title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="h-full w-full border-0"
            />
          )
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group relative flex h-full w-full items-center justify-center cursor-pointer"
            aria-label={`Play ${video.title}`}
          >
            {video.thumbnail_url ? (
              <img
                src={video.thumbnail_url}
                alt={video.title}
                loading="lazy"
                className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-70"
              />
            ) : (
              <div className="h-full w-full bg-[#183F20]" />
            )}
            <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-[#C6A64B] text-[#183F20] shadow-lg transition-transform group-hover:scale-105">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </span>
          </button>
        )}
      </div>

      <CardContent className="space-y-2 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-[#183F20]">{video.title}</h3>
          {video.is_illustrative ? (
            <Badge tone="amber">Illustrative Video</Badge>
          ) : null}
        </div>
        {video.description ? (
          <p className="text-sm text-stone-600">{video.description}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
