// Deterministic stand-ins for real flakiness, so the demo always tells the same story.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const attempt = Number(process.env.GITHUB_RUN_ATTEMPT ?? '1');
const stressRun = Number(process.env.FLAKEPRINT_STRESS_RUN ?? '1');

export const total = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);

test('cart total adds line items', () => {
  assert.equal(total([{ price: 2, qty: 3 }, { price: 5, qty: 1 }]), 11);
});

test('payment webhook arrives before timeout', () => {
  // Loses the race on the first run attempt only: "Re-run failed jobs" makes it pass.
  assert.ok(attempt >= 2, `webhook not received within 500ms (run attempt ${attempt})`);
});

test('cache warm-up finishes before first request', () => {
  // Under `flakeprint stress`, loses on every second run in the same environment.
  assert.ok(stressRun % 2 === 1, `cache not warm after 50ms (stress run ${stressRun})`);
});

test('invoice date uses the UTC day', () => {
  // Timezone bug: uses the local day. Passes with TZ=UTC, fails in Asia/Kolkata.
  const d = new Date(Date.UTC(2026, 10, 28, 22, 30));
  assert.equal(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, '2026-11-28');
});
