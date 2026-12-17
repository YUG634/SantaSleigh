import type {
  AssignmentRecord,
  CityMeta,
  GroupState,
  Participant,
  RestrictedPair,
} from './mockData.ts';
import { INDIAN_CITIES } from './mockData.ts';

/**
 * Simulated network delay to mimic AWS API Gateway + Lambda latency cleanly.
 */
const wait = (ms = 280) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isRestrictedPair(
  userA: string,
  userB: string,
  restrictedPairs: RestrictedPair[]
): boolean {
  return restrictedPairs.some(
    (p) => (p.userA === userA && p.userB === userB) || (p.userA === userB && p.userB === userA)
  );
}

export function validateAssignments(
  activeParticipantIds: string[],
  assignments: Record<string, AssignmentRecord>,
  restrictedPairs: RestrictedPair[]
): { valid: boolean; error?: string } {
  if (!activeParticipantIds || activeParticipantIds.length < 3) {
    return { valid: false, error: 'At least 3 active participants are required for a Secret Santa draw.' };
  }

  const givers = Object.keys(assignments);
  if (givers.length !== activeParticipantIds.length) {
    return { valid: false, error: 'Not all active participants were assigned a recipient.' };
  }

  const receivedCounts = new Map<string, number>();
  for (const id of activeParticipantIds) {
    receivedCounts.set(id, 0);
  }

  for (const giverId of activeParticipantIds) {
    const record = assignments[giverId];
    if (!record || !record.receiverId) {
      return { valid: false, error: `Missing assignment for participant ${giverId}.` };
    }
    const receiverId = record.receiverId;
    if (giverId === receiverId) {
      return { valid: false, error: 'Self-assignment detected.' };
    }
    if (!receivedCounts.has(receiverId)) {
      return { valid: false, error: 'Assigned recipient is not an active participant.' };
    }
    if (isRestrictedPair(giverId, receiverId, restrictedPairs)) {
      return { valid: false, error: 'Restricted pair violation detected.' };
    }
    receivedCounts.set(receiverId, (receivedCounts.get(receiverId) ?? 0) + 1);
  }

  for (const count of receivedCounts.values()) {
    if (count !== 1) {
      return { valid: false, error: 'Every participant must receive exactly one gift.' };
    }
  }

  return { valid: true };
}

export function runSecretSantaDrawSync(
  participants: Participant[],
  restrictedPairs: RestrictedPair[] = [],
  maxSteps = 25000
): { ok: true; assignments: Record<string, AssignmentRecord> } | { ok: false; error: string } {
  const active = participants.filter((p) => p.status !== 'DROPPED');
  if (active.length < 3) {
    return {
      ok: false,
      error: 'Need at least 3 active participants to start the Secret Santa draw.',
    };
  }

  const activeIds = [...new Set(active.map((p) => p.id))];
  if (activeIds.length !== active.length) {
    return { ok: false, error: 'Duplicate participant IDs detected.' };
  }

  const allowedMap = new Map<string, string[]>();
  for (const giver of active) {
    const allowed = active
      .filter((rec) => rec.id !== giver.id && !isRestrictedPair(giver.id, rec.id, restrictedPairs))
      .map((rec) => rec.id);

    if (allowed.length === 0) {
      return {
        ok: false,
        error: `${giver.name} has no eligible recipients left under the current restriction rules. Please relax a restriction.`,
      };
    }
    allowedMap.set(giver.id, shuffleArray(allowed));
  }

  const orderedGivers = [...activeIds].sort(
    (a, b) => (allowedMap.get(a)?.length ?? 0) - (allowedMap.get(b)?.length ?? 0)
  );

  const usedReceivers = new Set<string>();
  const resultMapping: Record<string, string> = {};
  let steps = 0;
  let aborted = false;

  function backtrack(index: number): boolean {
    if (aborted) return false;
    if (index === orderedGivers.length) return true;

    steps += 1;
    if (steps > maxSteps) {
      aborted = true;
      return false;
    }

    const giverId = orderedGivers[index];
    const candidates = allowedMap.get(giverId) ?? [];

    for (const candidateId of candidates) {
      if (usedReceivers.has(candidateId)) continue;

      usedReceivers.add(candidateId);
      resultMapping[giverId] = candidateId;

      if (backtrack(index + 1)) return true;

      usedReceivers.delete(candidateId);
      delete resultMapping[giverId];
    }

    return false;
  }

  const solved = backtrack(0);
  if (!solved) {
    return {
      ok: false,
      error: aborted
        ? 'Could not find a valid draw within the search limit. Try removing one restriction pair.'
        : 'Impossible draw configuration! Current restricted pairs prevent a complete Secret Santa match. Please remove a restriction rule.',
    };
  }

  const now = new Date().toISOString();
  const assignments: Record<string, AssignmentRecord> = {};
  for (const giverId of activeIds) {
    assignments[giverId] = {
      receiverId: resultMapping[giverId],
      revealed: false,
      shipped: false,
      deliveryStage: 'PREPARING',
      updatedAt: now,
    };
  }

  const validation = validateAssignments(activeIds, assignments, restrictedPairs);
  if (!validation.valid) {
    return { ok: false, error: validation.error ?? 'Validation failed.' };
  }

  return { ok: true, assignments };
}

export interface DropoutResult {
  ok: boolean;
  requiresManualIntervention?: boolean;
  strategy?: 'DIRECT_STITCH' | 'MINIMAL_SWAP_2' | 'BOUNDED_MIN_CHANGE';
  changedCount?: number;
  affectedGiverIds?: string[];
  unaffectedCount?: number;
  assignments?: Record<string, AssignmentRecord>;
  auditSummary?: string;
  error?: string;
}

export function handleParticipantDropoutSync(
  participants: Participant[],
  currentAssignments: Record<string, AssignmentRecord>,
  droppedUserId: string,
  restrictedPairs: RestrictedPair[] = []
): DropoutResult {
  const droppedUser = participants.find((p) => p.id === droppedUserId);
  if (!droppedUser || droppedUser.status === 'DROPPED') {
    return { ok: false, error: 'Participant is not active in the group.' };
  }

  const remaining = participants.filter((p) => p.id !== droppedUserId && p.status !== 'DROPPED');
  if (remaining.length < 3) {
    return {
      ok: false,
      requiresManualIntervention: true,
      error: `Only ${remaining.length} participants remain after ${droppedUser.name} leaves. At least 3 participants are needed for a valid Secret Santa exchange.`,
    };
  }

  const remainingIds = remaining.map((p) => p.id);
  const giverOfDropped = remainingIds.find(
    (gid) => currentAssignments[gid]?.receiverId === droppedUserId
  );
  const receiverOfDropped = currentAssignments[droppedUserId]?.receiverId;

  if (!giverOfDropped || !receiverOfDropped || receiverOfDropped === droppedUserId) {
    return {
      ok: false,
      requiresManualIntervention: true,
      error: 'Assignment chain around the departing participant could not be resolved.',
    };
  }

  const canAssign = (g: string, r: string) => g !== r && !isRestrictedPair(g, r, restrictedPairs);
  const now = new Date().toISOString();

  const cloneBase = () => {
    const next: Record<string, AssignmentRecord> = {};
    for (const id of remainingIds) {
      next[id] = { ...currentAssignments[id] };
    }
    return next;
  };

  // Strategy 1: Direct Stitch (A -> B -> C becomes A -> C)
  if (canAssign(giverOfDropped, receiverOfDropped)) {
    const nextAssignments = cloneBase();
    nextAssignments[giverOfDropped] = {
      receiverId: receiverOfDropped,
      revealed: false,
      shipped: false,
      deliveryStage: 'PREPARING',
      updatedAt: now,
    };

    return {
      ok: true,
      strategy: 'DIRECT_STITCH',
      changedCount: 1,
      affectedGiverIds: [giverOfDropped],
      unaffectedCount: remainingIds.length - 1,
      assignments: nextAssignments,
      auditSummary: `Direct stitch applied: 1 assignment updated, ${remainingIds.length - 1} preserved.`,
    };
  }

  // Strategy 2: Minimal 2-giver swap
  const otherGivers = remainingIds.filter((id) => id !== giverOfDropped);
  for (const helperX of otherGivers) {
    const y = currentAssignments[helperX]?.receiverId;
    if (!y || y === droppedUserId) continue;

    if (canAssign(giverOfDropped, y) && canAssign(helperX, receiverOfDropped)) {
      const nextAssignments = cloneBase();
      nextAssignments[giverOfDropped] = {
        receiverId: y,
        revealed: false,
        shipped: false,
        deliveryStage: 'PREPARING',
        updatedAt: now,
      };
      nextAssignments[helperX] = {
        receiverId: receiverOfDropped,
        revealed: false,
        shipped: false,
        deliveryStage: 'PREPARING',
        updatedAt: now,
      };

      return {
        ok: true,
        strategy: 'MINIMAL_SWAP_2',
        changedCount: 2,
        affectedGiverIds: [giverOfDropped, helperX],
        unaffectedCount: remainingIds.length - 2,
        assignments: nextAssignments,
        auditSummary: `Minimal 2-giver adjustment applied: 2 assignments updated, ${remainingIds.length - 2} preserved.`,
      };
    }
  }

  // Strategy 3: Bounded minimum-change search
  let bestSolution: Record<string, string> | null = null;
  let bestChangedCount = Infinity;
  let searchSteps = 0;
  const maxSearchSteps = 20000;

  const allowedMap = new Map<string, string[]>();
  for (const g of remainingIds) {
    const origTarget = g === giverOfDropped ? null : currentAssignments[g]?.receiverId;
    const candidates = remainingIds.filter((r) => canAssign(g, r));
    candidates.sort((a, b) => (a === origTarget ? -1 : b === origTarget ? 1 : 0));
    allowedMap.set(g, candidates);
  }

  const orderedGivers = [...remainingIds].sort((a, b) => {
    if (a === giverOfDropped) return -1;
    if (b === giverOfDropped) return 1;
    return (allowedMap.get(a)?.length ?? 0) - (allowedMap.get(b)?.length ?? 0);
  });

  const used = new Set<string>();
  const working: Record<string, string> = {};

  function searchMinChange(idx: number, currentChanges: number) {
    if (currentChanges >= bestChangedCount) return;
    searchSteps += 1;
    if (searchSteps > maxSearchSteps) return;

    if (idx === orderedGivers.length) {
      bestChangedCount = currentChanges;
      bestSolution = { ...working };
      return;
    }

    const g = orderedGivers[idx];
    const origTarget = g === giverOfDropped ? null : currentAssignments[g]?.receiverId;

    for (const r of allowedMap.get(g) ?? []) {
      if (used.has(r)) continue;
      const isChange = r !== origTarget ? 1 : 0;
      if (currentChanges + isChange >= bestChangedCount) continue;

      used.add(r);
      working[g] = r;
      searchMinChange(idx + 1, currentChanges + isChange);
      used.delete(r);
      delete working[g];
    }
  }

  searchMinChange(0, 0);

  if (!bestSolution) {
    return {
      ok: false,
      requiresManualIntervention: true,
      error:
        'No valid automatic reassignment satisfies all restricted pairs after this dropout. Organiser manual intervention is required.',
    };
  }

  const nextAssignments: Record<string, AssignmentRecord> = {};
  const affectedGiverIds: string[] = [];
  const solution = bestSolution as Record<string, string>;

  for (const g of remainingIds) {
    const newReceiver = solution[g];
    const prev = currentAssignments[g];
    const changed = !prev || prev.receiverId !== newReceiver;
    if (changed) affectedGiverIds.push(g);

    nextAssignments[g] = {
      receiverId: newReceiver,
      revealed: changed ? false : prev.revealed,
      shipped: changed ? false : prev.shipped,
      deliveryStage: changed ? 'PREPARING' : prev.deliveryStage,
      updatedAt: changed ? now : prev.updatedAt,
    };
  }

  return {
    ok: true,
    strategy: 'BOUNDED_MIN_CHANGE',
    changedCount: affectedGiverIds.length,
    affectedGiverIds,
    unaffectedCount: remainingIds.length - affectedGiverIds.length,
    assignments: nextAssignments,
    auditSummary: `Minimum-change search applied: ${affectedGiverIds.length} assignments updated, ${
      remainingIds.length - affectedGiverIds.length
    } preserved.`,
  };
}

export interface MyAssignmentView {
  giverId: string;
  revealed: boolean;
  shipped: boolean;
  deliveryStage: 'PREPARING' | 'DISPATCHED' | 'DELIVERED';
  updatedAt: string;
  recipient: {
    id: string;
    name: string;
    city: string;
    avatar: Participant['avatar'];
    wishlist: Participant['wishlist'];
  };
}

export interface SleighRoute {
  routeId: string;
  fromCity: string;
  toCity: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  deliveryStage: 'DISPATCHED' | 'DELIVERED';
}

export interface GroupProgressView {
  totalActive: number;
  dispatchedCount: number;
  deliveredCount: number;
  revealedCount: number;
  sleighRoutes: SleighRoute[];
}

export function getMyAssignmentSync(
  groupStatus: GroupState['status'],
  participants: Participant[],
  assignments: Record<string, AssignmentRecord>,
  callerId: string | null
): MyAssignmentView | null {
  if (!callerId || groupStatus !== 'DRAW_COMPLETED') return null;
  const myRecord = assignments[callerId];
  if (!myRecord) return null;
  const recipient = participants.find((p) => p.id === myRecord.receiverId);
  if (!recipient) return null;

  return {
    giverId: callerId,
    revealed: myRecord.revealed,
    shipped: myRecord.shipped,
    deliveryStage: myRecord.deliveryStage,
    updatedAt: myRecord.updatedAt,
    recipient: {
      id: recipient.id,
      name: recipient.name,
      city: recipient.city,
      avatar: recipient.avatar,
      wishlist: recipient.wishlist,
    },
  };
}

export function getGroupProgressSync(
  groupStatus: GroupState['status'],
  participants: Participant[],
  assignments: Record<string, AssignmentRecord>,
  citiesDict: Record<string, CityMeta> = INDIAN_CITIES
): GroupProgressView {
  const active = participants.filter((p) => p.status !== 'DROPPED');
  if (groupStatus !== 'DRAW_COMPLETED') {
    return {
      totalActive: active.length,
      dispatchedCount: 0,
      deliveredCount: 0,
      revealedCount: 0,
      sleighRoutes: [],
    };
  }

  let dispatchedCount = 0;
  let deliveredCount = 0;
  let revealedCount = 0;
  const sleighRoutes: SleighRoute[] = [];

  for (const giver of active) {
    const rec = assignments[giver.id];
    if (!rec) continue;
    if (rec.revealed) revealedCount += 1;
    if (rec.shipped) {
      dispatchedCount += 1;
      if (rec.deliveryStage === 'DELIVERED') deliveredCount += 1;

      const recipient = participants.find((p) => p.id === rec.receiverId);
      if (recipient && citiesDict[giver.city] && citiesDict[recipient.city]) {
        sleighRoutes.push({
          routeId: `sleigh-${giver.id}`,
          fromCity: giver.city,
          toCity: recipient.city,
          fromCoords: citiesDict[giver.city].coords,
          toCoords: citiesDict[recipient.city].coords,
          deliveryStage: rec.deliveryStage === 'DELIVERED' ? 'DELIVERED' : 'DISPATCHED',
        });
      }
    }
  }

  return {
    totalActive: active.length,
    dispatchedCount,
    deliveredCount,
    revealedCount,
    sleighRoutes,
  };
}

/**
 * Clean Async Service Layer (1:1 parity with future AWS Lambda + API Gateway endpoints)
 */
export const mockBackend = {
  async createGroup(payload: {
    name: string;
    budget: number;
    deadline: string;
    organizerId: string;
    restrictedPairs: RestrictedPair[];
  }): Promise<{ ok: true; group: GroupState; restrictedPairs: RestrictedPair[] }> {
    await wait(260);
    return {
      ok: true,
      group: {
        id: `grp-${Date.now()}`,
        name: payload.name.trim() || 'Winter Holiday Exchange',
        budget: Math.max(100, Number(payload.budget) || 1000),
        deadline: payload.deadline || '2026-12-24',
        inviteCode: 'SANTA-2026-XMAS',
        organizerId: payload.organizerId,
        status: 'PRE_DRAW',
        drawVersion: 0,
        createdAt: new Date().toISOString(),
      },
      restrictedPairs: payload.restrictedPairs,
    };
  },

  async previewGroupByCode(
    inviteCode: string,
    currentGroup: GroupState,
    participants: Participant[]
  ): Promise<{
    ok: boolean;
    group?: GroupState;
    organizerName?: string;
    memberCount?: number;
    error?: string;
  }> {
    await wait(220);
    const cleaned = inviteCode.trim().toUpperCase();
    if (!cleaned) return { ok: false, error: 'Please enter an invitation code.' };
    if (cleaned !== currentGroup.inviteCode && cleaned !== 'SANTA-2026-XMAS') {
      return {
        ok: false,
        error: `No party found for code "${cleaned}". Try ${currentGroup.inviteCode}.`,
      };
    }
    const organizer = participants.find((p) => p.id === currentGroup.organizerId);
    const activeCount = participants.filter((p) => p.status !== 'DROPPED').length;
    return {
      ok: true,
      group: currentGroup,
      organizerName: organizer?.name ?? 'Ayush Patel',
      memberCount: activeCount,
    };
  },

  async joinGroup(
    inviteCode: string,
    currentGroup: GroupState,
    participants: Participant[],
    userId: string | null
  ): Promise<{ ok: boolean; assignedUserId?: string; error?: string }> {
    await wait(260);
    const cleaned = inviteCode.trim().toUpperCase();
    if (cleaned !== currentGroup.inviteCode && cleaned !== 'SANTA-2026-XMAS') {
      return { ok: false, error: `Invalid invite code "${cleaned}".` };
    }
    const fallbackUser = userId ?? participants[1]?.id ?? 'u-rohan';
    return { ok: true, assignedUserId: fallbackUser };
  },

  async updateProfile(
    userId: string,
    updates: Pick<Participant, 'name' | 'city' | 'avatar' | 'wishlist'>
  ): Promise<{ ok: true; userId: string; updates: Pick<Participant, 'name' | 'city' | 'avatar' | 'wishlist'> }> {
    await wait(200);
    return { ok: true, userId, updates };
  },

  async runDraw(participants: Participant[], restrictedPairs: RestrictedPair[]) {
    await wait(450);
    return runSecretSantaDrawSync(participants, restrictedPairs);
  },

  async getMyAssignment(
    groupStatus: GroupState['status'],
    participants: Participant[],
    assignments: Record<string, AssignmentRecord>,
    callerId: string | null
  ) {
    await wait(160);
    return getMyAssignmentSync(groupStatus, participants, assignments, callerId);
  },

  async handleDropout(
    participants: Participant[],
    currentAssignments: Record<string, AssignmentRecord>,
    droppedUserId: string,
    restrictedPairs: RestrictedPair[]
  ) {
    await wait(320);
    return handleParticipantDropoutSync(
      participants,
      currentAssignments,
      droppedUserId,
      restrictedPairs
    );
  },

  async markShipped(
    assignments: Record<string, AssignmentRecord>,
    callerId: string
  ): Promise<{ ok: boolean; updatedRecord?: AssignmentRecord }> {
    await wait(240);
    const existing = assignments[callerId];
    if (!existing) return { ok: false };
    return {
      ok: true,
      updatedRecord: {
        ...existing,
        revealed: true,
        shipped: true,
        deliveryStage: 'DISPATCHED',
        updatedAt: new Date().toISOString(),
      },
    };
  },

  async getGroupProgress(
    groupStatus: GroupState['status'],
    participants: Participant[],
    assignments: Record<string, AssignmentRecord>
  ) {
    await wait(120);
    return getGroupProgressSync(groupStatus, participants, assignments, INDIAN_CITIES);
  },
};
