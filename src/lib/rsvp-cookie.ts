export const RSVP_COOKIE_MAX_AGE = 60 * 60 * 24 * 180;

export function rsvpCookieName(shareSlug: string) {
  return `tb_rsvp_${shareSlug}`;
}

export function rsvpCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: RSVP_COOKIE_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  };
}
