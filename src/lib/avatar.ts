import { ds } from '../design/colors';

/** Client avatars: the same initials and colour in the Leads table and on the lead's page. */
const AVATAR_BG = [ds.purple400, ds.teal400, ds.orange600, ds.magenta400, ds.green600, ds.teal600, ds.purple400];

/** A colour picked from the client's name, so a client always gets the same one. */
export const avatarBg = (seed: string) => AVATAR_BG[[...seed].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_BG.length];

/** Two initials, ignoring company suffixes and punctuation: "Al Ghurair Properties LLC" → "AG". */
export const clientInitials = (name: string) =>
  name.replace(/\b(LLC|Ltd\.?|Inc\.?)\b/g, '').replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
