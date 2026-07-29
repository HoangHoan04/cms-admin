import type { MediaFileType } from "../enums";

const MIME_TO_TYPE: Record<string, string> = {
  "video/mp4": "VIDEO",
  "video/webm": "VIDEO",
  "video/ogg": "VIDEO",
  "video/quicktime": "VIDEO",
  "video/x-msvideo": "VIDEO",
  "video/x-matroska": "VIDEO",
  "audio/mpeg": "AUDIO",
  "audio/mp3": "AUDIO",
  "audio/wav": "AUDIO",
  "audio/ogg": "AUDIO",
  "audio/aac": "AUDIO",
  "audio/flac": "AUDIO",
  "image/jpeg": "IMAGE",
  "image/png": "IMAGE",
  "image/gif": "IMAGE",
  "image/webp": "IMAGE",
  "image/svg+xml": "IMAGE",
  "image/bmp": "IMAGE",
};

export const detectFileType = (file?: File, fileName?: string): MediaFileType => {
  if (file?.type) {
    const mapped = MIME_TO_TYPE[file.type];
    if (mapped) return mapped as MediaFileType;
    if (file.type.startsWith("video/")) return "VIDEO";
    if (file.type.startsWith("audio/")) return "AUDIO";
    if (file.type.startsWith("image/")) return "IMAGE";
  }

  const raw = (fileName || "").split("?")[0].split("#")[0];
  const ext = raw.split(".").pop()?.toLowerCase() || "";
  if (["mp4", "webm", "mov", "avi", "mkv"].includes(ext)) return "VIDEO";
  if (["mp3", "wav", "ogg", "aac", "flac"].includes(ext)) return "AUDIO";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) return "IMAGE";
  return "HTML5";
};

export const readMediaDuration = (file: File, fileType: string): Promise<number | undefined> => {
  return new Promise((resolve) => {
    if (fileType !== "VIDEO" && fileType !== "AUDIO") {
      resolve(undefined);
      return;
    }
    const el = document.createElement(fileType === "VIDEO" ? "video" : "audio");
    const url = URL.createObjectURL(file);
    let done = false;

    const finish = (duration?: number) => {
      if (done) return;
      done = true;
      URL.revokeObjectURL(url);
      el.removeAttribute("src");
      el.load();
      resolve(duration !== undefined ? Math.round(duration) : undefined);
    };

    const tryReadDuration = () => {
      if (done) return;
      if (Number.isFinite(el.duration) && el.duration > 0) {
        finish(el.duration);
      } else if (!Number.isFinite(el.duration)) {
        try {
          el.currentTime = 0;
        } catch {
          //! ignore
        }
      }
    };

    el.preload = "metadata";
    el.onloadedmetadata = tryReadDuration;
    el.onseeked = tryReadDuration;
    el.ondurationchange = tryReadDuration;
    el.oncanplay = tryReadDuration;
    el.onerror = () => finish();

    setTimeout(() => finish(), 10000);

    el.src = url;
  });
};
