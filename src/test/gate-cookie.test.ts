import { describe, expect, it } from "vitest";
import { gateCookieOptions } from "@/lib/gate-cookie";

describe("Shared gate in the preview", () => {
  it("allows the encrypted session in an embedded preview without exposing it to JavaScript", () => {
    expect(gateCookieOptions()).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: "none",
      partitioned: true,
      path: "/",
    });
  });
});
