import {
  canCreateRoom,
  isValidPin,
  normalizeJamName,
  normalizePin,
} from "./roomForm";

describe("roomForm", () => {
  it("normalizes pin by trimming spaces", () => {
    expect(normalizePin(" 12345 ")).toBe("12345");
  });

  it("accepts only 5 digit pins", () => {
    expect(isValidPin("12345")).toBe(true);
    expect(isValidPin("01234")).toBe(true);
    expect(isValidPin("1234")).toBe(false);
    expect(isValidPin("123456")).toBe(false);
    expect(isValidPin("ABC12")).toBe(false);
    expect(isValidPin(" 12345 ")).toBe(true);
  });

  it("normalizes jam names and validates creation input", () => {
    expect(normalizeJamName("  My Jam  ")).toBe("My Jam");
    expect(canCreateRoom("My Jam")).toBe(true);
    expect(canCreateRoom("   ")).toBe(false);
  });
});
