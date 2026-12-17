import assert from 'node:assert/strict';
import {
  INITIAL_PARTICIPANTS,
  INITIAL_RESTRICTIONS,
  INITIAL_ASSIGNMENTS,
} from '../services/mockData.ts';
import {
  runSecretSantaDrawSync,
  validateAssignments,
  handleParticipantDropoutSync,
} from '../services/mockBackend.ts';

console.log("Running Santa's Sleigh TypeScript Engine Tests...");

// 1. Basic 3-participant draw
{
  const p3 = INITIAL_PARTICIPANTS.slice(0, 3);
  const res = runSecretSantaDrawSync(p3, []);
  assert.equal(res.ok, true, '3-participant draw should succeed');
  if (res.ok) {
    const val = validateAssignments(p3.map((p) => p.id), res.assignments, []);
    assert.equal(val.valid, true);
  }
  console.log('✓ Test 1: Basic 3-participant draw passed');
}

// 2. Odd-group (7 participants) with restrictions
{
  const res = runSecretSantaDrawSync(INITIAL_PARTICIPANTS, INITIAL_RESTRICTIONS);
  assert.equal(res.ok, true, '7-participant constrained draw should succeed');
  if (res.ok) {
    const val = validateAssignments(
      INITIAL_PARTICIPANTS.map((p) => p.id),
      res.assignments,
      INITIAL_RESTRICTIONS
    );
    assert.equal(val.valid, true);
  }
  console.log('✓ Test 2: Odd-group constrained draw passed');
}

// 3. Impossible configuration rejected cleanly
{
  const p3 = INITIAL_PARTICIPANTS.slice(0, 3);
  const impossible = [
    { id: 'i1', userA: p3[0].id, userB: p3[1].id },
    { id: 'i2', userA: p3[0].id, userB: p3[2].id },
  ];
  const res = runSecretSantaDrawSync(p3, impossible);
  assert.equal(res.ok, false);
  console.log('✓ Test 3: Impossible configuration rejected cleanly');
}

// 4. Dropout direct stitch (1 change only, unaffected preserved)
{
  const res = handleParticipantDropoutSync(
    INITIAL_PARTICIPANTS,
    INITIAL_ASSIGNMENTS,
    'u-diya',
    INITIAL_RESTRICTIONS
  );
  assert.equal(res.ok, true);
  assert.equal(res.changedCount, 1);
  assert.deepEqual(res.affectedGiverIds, ['u-ayush']);
  assert.equal(res.assignments?.['u-ayush'].receiverId, 'u-kabir');
  assert.equal(res.assignments?.['u-kabir'].shipped, true);
  console.log('✓ Test 4: Dropout direct stitch preserved unaffected assignments');
}

// 5. Dropout when direct stitch violates restriction -> minimal 2-swap
{
  const customAssign = {
    'u-kabir': { receiverId: 'u-ayush', revealed: true, shipped: true, deliveryStage: 'DISPATCHED', updatedAt: '' },
    'u-ayush': { receiverId: 'u-ananya', revealed: true, shipped: true, deliveryStage: 'DISPATCHED', updatedAt: '' },
    'u-ananya': { receiverId: 'u-rohan', revealed: true, shipped: false, deliveryStage: 'PREPARING', updatedAt: '' },
    'u-rohan': { receiverId: 'u-diya', revealed: true, shipped: false, deliveryStage: 'PREPARING', updatedAt: '' },
    'u-diya': { receiverId: 'u-priya', revealed: true, shipped: false, deliveryStage: 'PREPARING', updatedAt: '' },
    'u-priya': { receiverId: 'u-kabir', revealed: true, shipped: false, deliveryStage: 'PREPARING', updatedAt: '' },
  };
  const subset = INITIAL_PARTICIPANTS.slice(0, 6);
  const res = handleParticipantDropoutSync(subset, customAssign, 'u-diya', INITIAL_RESTRICTIONS);
  assert.equal(res.ok, true);
  assert.equal(res.changedCount, 2);
  if (res.assignments) {
    const val = validateAssignments(
      subset.filter((p) => p.id !== 'u-diya').map((p) => p.id),
      res.assignments,
      INITIAL_RESTRICTIONS
    );
    assert.equal(val.valid, true);
  }
  console.log('✓ Test 5: Dropout with restricted direct edge solved via minimal 2-swap');
}

console.log("All Santa's Sleigh TypeScript engine tests passed!");
