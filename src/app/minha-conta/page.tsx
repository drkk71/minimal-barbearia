import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ClientAccount } from "@/components/booking/ClientAccount";
export const metadata = { title: "Minha conta | Minimal Barbearia" };
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar?callbackUrl=%2Fminha-conta");
  const staff = session.user.role === "ADMIN" || session.user.role === "BARBER";
  // "Minha Conta" for the team means the panel; ?view=client keeps the client view on purpose.
  if (staff && (await searchParams).view !== "client") redirect("/painel");
  return <ClientAccount name={session.user.name?.split(" ")[0] || "cliente"} userId={session.user.id} staff={staff} />;
}
