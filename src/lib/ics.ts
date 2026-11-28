type CalendarAppointment = {
  id: string; startAt: string; endAt: string;
  barber: { displayName: string };
  services: { serviceNameSnapshot: string }[];
};
const escapeText = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
const utc = (value: string) => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
// RFC 5545: lines are folded at 75 UTF-8 octets, never inside a Unicode character.
function fold(line: string) {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "", bytes = 0;
  for (const char of line) {
    const length = encoder.encode(char).length;
    if (bytes + length > 75) { lines.push(current); current = " "; bytes = 1; }
    current += char; bytes += length;
  }
  return [...lines, current].join("\r\n");
}
export function createAppointmentIcs(appointment: CalendarAppointment, now = new Date()) {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Minimal Barbearia//Agendamento//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-TIMEZONE:America/Sao_Paulo", "BEGIN:VEVENT", `UID:${escapeText(appointment.id)}@minimalbarbearia`,
    `DTSTAMP:${utc(now.toISOString())}`, `DTSTART:${utc(appointment.startAt)}`, `DTEND:${utc(appointment.endAt)}`,
    `SUMMARY:${escapeText("Minimal Barbearia · " + appointment.services.map((s) => s.serviceNameSnapshot).join(" + "))}`,
    `DESCRIPTION:${escapeText("Atendimento com " + appointment.barber.displayName + ". Horário local: America/Sao_Paulo. Pagamento presencial.")}`,
    `LOCATION:${escapeText("Rua Fernão Dias, 308A — Centro, Perdões/MG")}`, "STATUS:CONFIRMED", "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
}
