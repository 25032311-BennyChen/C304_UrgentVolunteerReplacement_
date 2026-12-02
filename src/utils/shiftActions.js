// Business rules for withdrawing, awarding points, redeeming rewards and saving profiles.
// Pure functions: they never touch React state. They take the current data and return
// either { ok: false, message } or { ok: true, message, ...updated arrays }.
// App.js calls these and stores the returned arrays with its state setters.

import {
  getApplicationPoints,
  getBalance,
  hasAwardedPoints,
  hasShiftEnded,
  hasShiftStarted,
  makeId,
  validateWithdrawalReason,
} from "./shiftUtils";

const fail = (message) => ({ ok: false, message });

// Withdraw an approved, not-yet-started shift and release it for other volunteers.
export function withdrawShift({ applications, shifts }, userId, applicationId, reason, now = new Date()) {
  const application = applications.find((a) => a.id === applicationId);
  const shift = application && shifts.find((s) => s.id === application.shiftId);

  if (!application || !shift) return fail("Shift record not found.");
  if (application.volunteerId !== userId) return fail("You can only withdraw from your own shifts.");
  if (application.status !== "approved") return fail("Only approved shifts can be withdrawn.");
  if (hasShiftStarted(shift, now)) {
    return fail("This shift has already started, so it can no longer be withdrawn.");
  }
  const reasonError = validateWithdrawalReason(reason);
  if (reasonError) return fail(reasonError);

  return {
    ok: true,
    message: "You have withdrawn from the shift. It is now open for other volunteers.",
    // A withdrawn application no longer occupies capacity; the shift is flagged so it
    // can appear on the Volunteer Home urgency board.
    applications: applications.map((a) =>
      a.id === applicationId ? { ...a, status: "withdrawn", withdrawalReason: reason.trim() } : a
    ),
    shifts: shifts.map((s) => (s.id === shift.id ? { ...s, replacementNeeded: true } : s)),
  };
}

// Mark an approved, finished shift as completed and award points exactly once.
export function completeApplication({ applications, shifts, pointTransactions }, applicationId, now = new Date()) {
  const application = applications.find((a) => a.id === applicationId);
  const shift = application && shifts.find((s) => s.id === application.shiftId);

  if (!application || !shift) return fail("Application not found.");
  if (application.status !== "approved") return fail("Only approved shifts can be marked completed.");
  if (!hasShiftEnded(shift, now)) return fail("The shift has not ended yet.");
  if (hasAwardedPoints(pointTransactions, applicationId)) {
    return fail("Points were already awarded for this shift.");
  }

  const points = getApplicationPoints(application, shift);
  const timestamp = now.toISOString();

  return {
    ok: true,
    message: `Completion verified. ${points} points awarded.`,
    applications: applications.map((a) =>
      a.id === applicationId
        ? { ...a, status: "completed", completedAt: timestamp, awardedPoints: points, agreedPoints: points }
        : a
    ),
    pointTransactions: [
      ...pointTransactions,
      {
        id: makeId("T"),
        userId: application.volunteerId,
        applicationId,
        rewardId: null,
        amount: points,
        type: "earn",
        createdAt: timestamp,
      },
    ],
  };
}

// Redeem a reward: needs stock and enough points. Deducts points and reduces stock.
export function redeemReward({ rewards, pointTransactions }, userId, rewardId, now = new Date()) {
  const reward = rewards.find((r) => r.id === rewardId);
  if (!reward) return fail("Reward not found.");
  if (reward.stock <= 0) return fail(`${reward.name} is out of stock.`);

  const balance = getBalance(pointTransactions, userId);
  if (balance < reward.cost) {
    return fail(`Not enough points. You need ${reward.cost - balance} more to redeem ${reward.name}.`);
  }

  return {
    ok: true,
    message: `Redeemed ${reward.name}. Your new balance is ${balance - reward.cost} points.`,
    rewards: rewards.map((r) => (r.id === rewardId ? { ...r, stock: r.stock - 1 } : r)),
    pointTransactions: [
      ...pointTransactions,
      {
        id: makeId("T"),
        userId,
        applicationId: null,
        rewardId,
        amount: -reward.cost,
        type: "redeem",
        createdAt: now.toISOString(),
      },
    ],
  };
}

export function saveProfile(users, userId, changes) {
  const emailTaken = users.some(
    (u) => u.id !== userId && u.email.toLowerCase() === changes.email.toLowerCase()
  );
  if (emailTaken) return fail("That email is already used by another account.");

  return {
    ok: true,
    message: "Profile updated.",
    users: users.map((u) => (u.id === userId ? { ...u, ...changes } : u)),
  };
}
