import { ZodError, type ZodType } from "zod";
import { AuthorizationError } from "@/lib/rbac";
import { BookingError } from "@/lib/booking/errors";

/** Shared route-handler plumbing: typed JSON errors, Zod parsing and dynamic params. */
export type Params<K extends string = string> = { params: Promise<Record<K, string>> };

export class HttpError extends Error {
  constructor(public readonly status: number, public readonly code: string, message?: string) { super(message ?? code); }
}

export function errorResponse(error: unknown): Response {
  if (error instanceof BookingError || error instanceof HttpError)
    return Response.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  if (error instanceof AuthorizationError)
    return Response.json({ error: { code: error.message, message: error.status === 401 ? "Faça login para continuar." : "Acesso negado." } }, { status: error.status });
  if (error instanceof ZodError)
    return Response.json({ error: { code: "INVALID_INPUT", message: "Dados inválidos.",
      issues: error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) } }, { status: 400 });
  console.error("[api] unexpected error", error);
  return Response.json({ error: { code: "INTERNAL_ERROR", message: "Erro inesperado. Tente novamente." } }, { status: 500 });
}

export function route<C = unknown>(handler: (request: Request, context: C) => Promise<Response>) {
  return async (request: Request, context: C): Promise<Response> => {
    try { return await handler(request, context); } catch (error) { return errorResponse(error); }
  };
}

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try { raw = await request.json(); } catch { throw new HttpError(400, "INVALID_JSON", "Corpo JSON inválido."); }
  return schema.parse(raw);
}

export function parseQuery<T>(request: Request, schema: ZodType<T>): T {
  const params = Object.fromEntries(new URL(request.url).searchParams.entries());
  return schema.parse(params);
}

export const json = (data: unknown, status = 200) => Response.json(data, { status });
