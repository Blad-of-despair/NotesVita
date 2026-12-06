export function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

export function jsonError(message, status) {
  return jsonResponse({ error: message }, status);
}

const MAX_BODY_BYTES = 256 * 1024;

export async function readJsonObject(request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return { valid: false, error: "Request body too large" };
  }
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { valid: false, error: "Request body must be a JSON object" };
    }
    return { valid: true, value };
  } catch {
    return { valid: false, error: "Request body must be valid JSON" };
  }
}
