import { auth, isGoogleAuthConfigured } from "@/auth";
import { BookingFlow } from "@/components/booking/BookingFlow";
export const metadata = { title: "Agendar horário | Minimal Barbearia" };
export default async function BookingPage() {
  const session = await auth();
  return <BookingFlow googleConfigured={isGoogleAuthConfigured} initialUserId={session?.user?.id} />;
}
