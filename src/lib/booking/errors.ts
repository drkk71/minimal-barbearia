/** Typed domain errors: every rejection of the booking engine maps to one stable code + HTTP status. */
export const BOOKING_ERRORS = {
  INVALID_INPUT: 400,
  NOT_FOUND: 404,
  FORBIDDEN: 403,
  SLOT_UNAVAILABLE: 409,
  INVALID_TRANSITION: 409,
  PAST_TIME: 422,
  BOOKING_TOO_SOON: 422,
  BEYOND_BOOKING_HORIZON: 422,
  CANCEL_WINDOW_CLOSED: 422,
  SERVICE_UNAVAILABLE: 422,
  PACKAGE_NOT_OWNED: 403,
  PACKAGE_INACTIVE: 422,
  PACKAGE_EXHAUSTED: 422,
  PACKAGE_EXPIRED: 422,
  PACKAGE_INCOMPATIBLE: 422,
  PACKAGE_BALANCE_OUT_OF_RANGE: 422,
} as const;

export type BookingErrorCode = keyof typeof BOOKING_ERRORS;

export class BookingError extends Error {
  readonly status: number;
  constructor(public readonly code: BookingErrorCode, message?: string) {
    super(message ?? code);
    this.name = "BookingError";
    this.status = BOOKING_ERRORS[code];
  }
}

/** PostgreSQL 23P01 = exclusion_violation raised by the `appointment_no_overlap` constraint. */
export function isOverlapViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; message?: unknown; meta?: unknown };
  const text = [candidate.code, candidate.message, JSON.stringify(candidate.meta ?? null)].join(" ");
  return /23P01|appointment_no_overlap|exclusion constraint/i.test(text);
}
