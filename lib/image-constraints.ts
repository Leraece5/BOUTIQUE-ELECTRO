const IMAGE_TYPE_LABELS: Record<string, string> = {
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

function joinLabels(labels: string[]): string {
  if (labels.length <= 1) {
    return labels.join("");
  }

  return `${labels.slice(0, -1).join(", ")} ou ${labels[labels.length - 1]}`;
}

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES: readonly string[] =
  Object.keys(IMAGE_TYPE_LABELS);

export const ALLOWED_IMAGE_LABEL = joinLabels(
  ALLOWED_IMAGE_TYPES.map((type) => IMAGE_TYPE_LABELS[type]),
);

export const MAX_IMAGE_LABEL = `${MAX_IMAGE_BYTES / (1024 * 1024)} Mo`;
