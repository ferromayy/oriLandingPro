export type MetaRequestContext = {
  fbp: string | null;
  fbc: string | null;
  clientIp: string | null;
  userAgent: string | null;
  eventSourceUrl: string | null;
};

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  const parts = header.split(";");
  for (const part of parts) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) {
      const value = rest.join("=").trim();
      return value || null;
    }
  }
  return null;
}

function readClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || null;
}

export function readMetaRequestContext(
  request: Request,
  eventSourceUrl?: string | null,
): MetaRequestContext {
  const cookie = request.headers.get("cookie");
  const referer = request.headers.get("referer");
  return {
    fbp: readCookie(cookie, "_fbp"),
    fbc: readCookie(cookie, "_fbc"),
    clientIp: readClientIp(request),
    userAgent: request.headers.get("user-agent"),
    eventSourceUrl: eventSourceUrl?.trim() || referer || null,
  };
}
