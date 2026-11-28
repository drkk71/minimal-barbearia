import { z } from "zod";
import { hash } from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError, json, parseBody, route } from "@/lib/api/http";

export const runtime = "nodejs";
const registration = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  phone: z.string().trim().regex(/^[+\d\s().-]{10,30}$/, "Informe um telefone válido.")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Informe um telefone com DDD."),
  email: z.string().trim().toLowerCase().pipe(z.email("Informe um e-mail válido.")),
  password: z.string().min(8, "Use pelo menos 8 caracteres.").max(72, "Use até 72 caracteres.")
    .refine((v) => new TextEncoder().encode(v).length <= 72, "Use uma senha com até 72 bytes."),
}).strict();

export const POST = route(async (request) => {
  const { password, ...data } = await parseBody(request, registration);
  const passwordHash = await hash(password, 12);
  try {
    const user = await prisma.user.create({ data: { ...data, passwordHash, role: "CLIENT" },
      select: { id: true, name: true, email: true } });
    return json({ user }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      throw new HttpError(409, "EMAIL_EXISTS", "Este e-mail já está cadastrado. Entre com sua senha.");
    throw error;
  }
});
