import { describe, expect, it } from "@effect/vitest";

import { hideThirdPartyAntigravityWindows } from "./antigravityUsageLimitsFilter.ts";

describe("hideThirdPartyAntigravityWindows", () => {
  it("hides 3p- and Claude/GPT windows while keeping Gemini windows", () => {
    const filtered = hideThirdPartyAntigravityWindows({
      checkedAt: "2026-12-21T00:00:00.000Z",
      cliEmail: "person@x.com",
      windows: [
        {
          id: "gemini-5h",
          kind: "session",
          label: "Session",
          usedPercent: 40,
          windowDurationMins: 300,
        },
        {
          id: "gemini-weekly",
          kind: "weekly",
          label: "Weekly",
          usedPercent: 56.72,
          windowDurationMins: 10080,
        },
        {
          id: "3p-5h",
          kind: "session",
          label: "Claude and GPT session",
          usedPercent: 0,
          windowDurationMins: 300,
        },
        {
          id: "custom-claude",
          kind: "weekly",
          label: "Claude weekly",
          usedPercent: 10,
          windowDurationMins: 10080,
        },
      ],
    });

    expect(filtered.unavailable).toBeUndefined();
    expect(filtered.cliEmail).toBe("person@x.com");
    expect(filtered.windows.map((window) => window.id)).toEqual(["gemini-5h", "gemini-weekly"]);
  });

  it("returns unavailable when only third-party windows exist", () => {
    const filtered = hideThirdPartyAntigravityWindows({
      checkedAt: "2026-12-21T00:00:00.000Z",
      windows: [
        {
          id: "3p-5h",
          kind: "session",
          label: "Claude and GPT session",
          usedPercent: 0,
          windowDurationMins: 300,
        },
      ],
    });

    expect(filtered.windows).toEqual([]);
    expect(filtered.unavailable?.reason).toBe("probeFailed");
  });

  it("preserves already unavailable responses", () => {
    const unavailable = {
      checkedAt: "2026-12-21T00:00:00.000Z",
      windows: [],
      unavailable: {
        reason: "unsupported" as const,
        message: "Sign in to Antigravity.",
      },
    };

    expect(hideThirdPartyAntigravityWindows(unavailable)).toBe(unavailable);
  });
});
