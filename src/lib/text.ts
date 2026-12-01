/**
 * A text's sentences, split only where a stop is followed by a space, so the
 * dots inside names like org.atgrp.policy don't end one.
 */
export function sentences(text: string): string[] {
  return text.trim().split(/(?<=[.!?])\s+/);
}
