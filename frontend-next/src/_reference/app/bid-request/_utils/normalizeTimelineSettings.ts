import { v4 as uuidV4 } from 'uuid';
import type { ITimelineSettingsDetails, TMilestone, TMilestoneGroup } from '@/types/bidTypes';

function isMeaningfulString(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return lower !== 'null' && lower !== 'undefined';
}

function toStringOrEmpty(value: unknown): string {
  return isMeaningfulString(value) ? value : '';
}

function toBooleanOrDefault(value: unknown, defaultValue: boolean): boolean {
  return typeof value === 'boolean' ? value : defaultValue;
}

function toStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out = value
    .map((v) => {
      if (typeof v === 'string') return v;
      if (typeof v === 'number' || typeof v === 'bigint') return String(v);
      if (v && typeof v === 'object' && 'id' in (v as Record<string, unknown>)) {
        const id = (v as Record<string, unknown>).id;
        return typeof id === 'string' || typeof id === 'number' || typeof id === 'bigint'
          ? String(id)
          : null;
      }
      return null;
    })
    .filter((v): v is string => !!v && isMeaningfulString(v));
  return out.length > 0 ? out : [];
}

function normalizeMilestones(value: unknown): TMilestone[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((raw): TMilestone | null => {
      if (!raw || typeof raw !== 'object') return null;
      const obj = raw as Record<string, unknown>;

      const milestoneIdCandidate =
        (isMeaningfulString(obj.milestone_id) ? obj.milestone_id : null) ??
        (isMeaningfulString(obj.id) ? obj.id : null);

      const milestone_id = milestoneIdCandidate ? String(milestoneIdCandidate) : uuidV4();

      const name = toStringOrEmpty(obj.name);
      const due_date = toStringOrEmpty(obj.due_date);

      return {
        milestone_id,
        // keep `id` only if it's a meaningful string (avoid `null`)
        ...(isMeaningfulString(obj.id) ? { id: String(obj.id) } : {}),
        name,
        due_date,
        files: toStringArray(obj.files),
        languages: toStringArray(obj.languages),
      };
    })
    .filter((m): m is TMilestone => m !== null);
}

function normalizeMilestoneGroups(value: unknown): TMilestoneGroup[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((raw): TMilestoneGroup | null => {
      if (!raw || typeof raw !== 'object') return null;
      const obj = raw as Record<string, unknown>;

      const id = isMeaningfulString(obj.id) ? obj.id : uuidV4();
      const name = toStringOrEmpty(obj.name) || 'Group';
      const milestoneIds = toStringArray(obj.milestoneIds) ?? [];

      return { id: String(id), name, milestoneIds };
    })
    .filter((g): g is TMilestoneGroup => g !== null);
}

/**
 * Normalizes externally-provided (AI/import/backend) timeline settings into a stable shape.
 * Critical: guarantees `milestone_id` exists for each milestone to prevent Step 3 reset/auto-save loops.
 */
export function normalizeTimelineSettings(
  input: unknown,
  base?: ITimelineSettingsDetails,
): ITimelineSettingsDetails {
  const obj = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};

  const normalized: ITimelineSettingsDetails = {
    bid_due_date: toStringOrEmpty(obj.bid_due_date) || toStringOrEmpty(base?.bid_due_date),
    project_due_date:
      toStringOrEmpty(obj.project_due_date) || toStringOrEmpty(base?.project_due_date),
    rush_job: toBooleanOrDefault(obj.rush_job, base?.rush_job ?? false),
    milestones: Array.isArray(obj.milestones)
      ? normalizeMilestones(obj.milestones)
      : (base?.milestones ?? []),
    milestone_groups: Array.isArray(obj.milestone_groups)
      ? normalizeMilestoneGroups(obj.milestone_groups)
      : (base?.milestone_groups ?? []),
  };

  return normalized;
}
