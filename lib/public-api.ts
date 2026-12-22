const MAX_PUBLIC_REQUEST_LENGTH = 64_000;

type PublicJsonResult =
  | { success: true; data: unknown }
  | { success: false; message: string; status: number };

export async function readPublicJson(request: Request): Promise<PublicJsonResult> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (Number.isFinite(contentLength) && contentLength > MAX_PUBLIC_REQUEST_LENGTH) {
    return { success: false, message: "This request is too large.", status: 413 };
  }

  const body = await request.text();

  if (body.length > MAX_PUBLIC_REQUEST_LENGTH) {
    return { success: false, message: "This request is too large.", status: 413 };
  }

  try {
    return { success: true, data: JSON.parse(body) as unknown };
  } catch {
    return { success: false, message: "Invalid request data.", status: 400 };
  }
}

export function publicApiResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function readApiMessage(response: Response) {
  try {
    const result = await response.json() as { message?: unknown; reference?: unknown };

    return {
      message: typeof result.message === "string" ? result.message : "",
      reference: typeof result.reference === "string" ? result.reference : "",
    };
  } catch {
    return { message: "", reference: "" };
  }
}
