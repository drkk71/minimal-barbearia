import { auth, isGoogleAuthConfigured } from "@/auth";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const metadata = { title: "Agendar horário | Minimal Barbearia" };
export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const session = await auth();
  const user = session?.user?.id ? { id: session.user.id, name: session.user.name ?? null, email: session.user.email ?? null, role: session.user.role ?? "CLIENT" } : null;
  return <BookingFlow googleEnabled={isGoogleAuthConfigured} initialUser={user} />;
}
