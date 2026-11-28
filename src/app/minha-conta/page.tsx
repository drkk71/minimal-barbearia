import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ClientAccount } from "@/components/booking/ClientAccount";
export const metadata = { title: "Minha conta | Minimal Barbearia" };
export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar?callbackUrl=%2Fminha-conta");
  return <ClientAccount name={session.user.name?.split(" ")[0] || "cliente"} userId={session.user.id} />;
}
