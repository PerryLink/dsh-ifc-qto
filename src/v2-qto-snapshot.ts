export interface QtoSnapshotV2 {
  snapshotId: string;
  effectiveFrom: string;
  effectiveTo?: string;
  unitSystem: 'metric' | 'imperial';
}

export function resolveQtoRuleSnapshot(
  snapshots: readonly QtoSnapshotV2[],
  asOfDate: string,
  pinnedSnapshotId?: string,
): { schema: 'DomainResult/v1'; snapshot: QtoSnapshotV2 | null } {
  if (pinnedSnapshotId) {
    return {
      schema: 'DomainResult/v1',
      snapshot: snapshots.find((s) => s.snapshotId === pinnedSnapshotId) ?? null,
    };
  }
  const t = Date.parse(asOfDate);
  const found =
    snapshots.find((s) => t >= Date.parse(s.effectiveFrom) && t <= (s.effectiveTo ? Date.parse(s.effectiveTo) : Infinity)) ??
    null;
  return { schema: 'DomainResult/v1', snapshot: found };
}
