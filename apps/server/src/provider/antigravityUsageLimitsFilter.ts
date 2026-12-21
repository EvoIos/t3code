import type { ServerProviderUsageLimits } from "@t3tools/contracts";
import { makeUnavailableUsageLimits } from "@t3tools/provider-core/server/usageLimits";

const THIRD_PARTY_LABEL_PATTERN = /\b(?:claude|gpt)\b/i;

export function hideThirdPartyAntigravityWindows(
  limits: ServerProviderUsageLimits,
): ServerProviderUsageLimits {
  if (limits.unavailable !== undefined || limits.windows.length === 0) {
    return limits;
  }
  const windows = limits.windows.filter(
    (window) => !window.id.startsWith("3p-") && !THIRD_PARTY_LABEL_PATTERN.test(window.label),
  );
  if (windows.length === limits.windows.length) {
    return limits;
  }
  if (windows.length === 0) {
    return makeUnavailableUsageLimits({
      checkedAt: limits.checkedAt,
      reason: "probeFailed",
      message: "Antigravity did not return usable quota information.",
    });
  }
  return { ...limits, windows };
}
