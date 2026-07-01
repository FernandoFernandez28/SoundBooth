const ROOM_PIN_REGEX = /^\d{5}$/;

export function normalizePin(input: string): string {
  return input.trim();
}

export function isValidPin(input: string): boolean {
  return ROOM_PIN_REGEX.test(normalizePin(input));
}

export function normalizeJamName(input: string): string {
  return input.trim();
}

export function canCreateRoom(input: string): boolean {
  return normalizeJamName(input).length > 0;
}
