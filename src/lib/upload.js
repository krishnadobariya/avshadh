const ALLOWED_TYPES = {
  image: {
    mimes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    exts: ["jpg", "jpeg", "png", "webp", "avif"],
    maxBytes: 5 * 1024 * 1024,
  },
  pdf: {
    mimes: ["application/pdf"],
    exts: ["pdf"],
    maxBytes: 10 * 1024 * 1024,
  },
  video: {
    mimes: ["video/mp4", "video/webm", "video/quicktime"],
    exts: ["mp4", "webm", "mov"],
    maxBytes: 100 * 1024 * 1024,
  },
};

/**
 * Validate uploaded file MIME type, extension, and size on the server.
 */
export function validateUploadedFile(file, kind) {
  const rule = ALLOWED_TYPES[kind];
  if (!rule) return { ok: false, error: "Unsupported upload type." };

  if (!file || typeof file !== "object" || !file.size) {
    return { ok: false, error: "No file provided." };
  }

  if (file.size > rule.maxBytes) {
    const mb = Math.round(rule.maxBytes / (1024 * 1024));
    return { ok: false, error: `File exceeds maximum size of ${mb} MB.` };
  }

  const ext = String(file.name || "").split(".").pop()?.toLowerCase() || "";
  if (!rule.exts.includes(ext) || (file.type && !rule.mimes.includes(file.type))) {
    return {
      ok: false,
      error: `Invalid file type. Allowed: ${rule.exts.join(", ")}.`,
    };
  }

  return { ok: true, ext };
}
