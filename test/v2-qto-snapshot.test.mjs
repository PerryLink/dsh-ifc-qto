import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveQtoRuleSnapshot } from '../lib/v2-qto-snapshot.js';

test('resolveQtoRuleSnapshot honors effective range and pinned snapshot', () => {
  /** @type {import('../lib/v2-qto-snapshot.js').QtoSnapshotV2[]} */
  const snaps = [{ snapshotId: 'gb50500-2024', effectiveFrom: '2024-01-01', unitSystem: 'metric' }];
  const res = resolveQtoRuleSnapshot(snaps, '2026-12-18');
  assert.equal(res.schema, 'DomainResult/v1');
  assert.equal(res.snapshot?.snapshotId, 'gb50500-2024');
});
