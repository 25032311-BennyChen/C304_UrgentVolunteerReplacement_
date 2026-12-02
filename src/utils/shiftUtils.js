// Shared helper functions for My Shifts, Points & Rewards and Profile (Member 3).
// Pure functions only (no React) so they are easy to test and to reuse in CA2.

export const NORMAL_POINTS = 100;
export const MAX_REASON_LENGTH = 200;
export const MIN_REASON_LENGTH = 10;

export const STATUS_LABELS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  completed: "Completed",
};

// ---------- time helpers ----------

export function getHoursUntil(startAt, now = new Date()) {
  return (new Date(startAt).getTime() - now.getTime()) / (1000 * 60 * 60);
}

export function hasShiftStarted(shift, now = new Date()) {
  return new Date(shift.startAt).getTime() <= now.getTime();
}

export function hasShiftEnded(shift, now = new Date()) {
  return new Date(shift.endAt).getTime() <= now.getTime();
}

export function formatDateTime(isoString) {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleString("en-SG", {
    timeZone: "Asia/Singapore",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function makeId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ---------- urgency and points rules (from the proposal) ----------
// Critical: under 6h = 150 | Urgent: 6-24h = 125 | High: over 24-72h = 110
// Normal: over 72h = 100 | Expired shifts get no urgency bonus.

export function getPriority(startAt, now = new Date()) {
  const hours = getHoursUntil(startAt, now);
  if (hours <= 0) return { priority: "Expired", points: NORMAL_POINTS };
  if (hours < 6) return { priority: "Critical", points: 150 };
  if (hours <= 24) return { priority: "Urgent", points: 125 };
  if (hours <= 72) return { priority: "High", points: 110 };
  return { priority: "Normal", points: NORMAL_POINTS };
}

// Used when an organiser approves an application ("lock the point value at approval").
// Only genuine replacement vacancies qualify for the urgency bonus.
export function calculateAgreedPoints(shift, isReplacement, now = new Date()) {
  if (!isReplacement) return NORMAL_POINTS;
  return getPriority(shift.startAt, now).points;
}

// Prefer the locked value; fall back to a calculation if it is missing.
export function getApplicationPoints(application, shift) {
  if (typeof application.agreedPoints === "number") return application.agreedPoints;
  return calculateAgreedPoints(shift, application.isReplacement);
}

export function getBonusPoints(points) {
  return Math.max(0, points - NORMAL_POINTS);
}

// ---------- points balance ----------

export function getBalance(transactions, userId) {
  return transactions
    .filter((t) => t.userId === userId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function hasAwardedPoints(transactions, applicationId) {
  return transactions.some(
    (t) => t.type === "earn" && t.applicationId === applicationId
  );
}

// ---------- shift record helpers ----------

// Withdrawal is only allowed for approved shifts that have not started yet.
export function canWithdraw(application, shift, now = new Date()) {
  return application.status === "approved" && !hasShiftStarted(shift, now);
}

// Label shown to the volunteer (adds time-based detail to "approved").
export function getDisplayStatus(application, shift, now = new Date()) {
  if (application.status !== "approved") {
    return STATUS_LABELS[application.status] || application.status;
  }
  if (hasShiftEnded(shift, now)) return "Approved - awaiting completion verification";
  if (hasShiftStarted(shift, now)) return "Approved - in progress";
  return "Approved";
}

// Returns an error message, or "" when the reason is valid.
export function validateWithdrawalReason(reason) {
  const trimmed = reason.trim();
  if (trimmed.length === 0) return "Please tell the organiser why you are withdrawing.";
  if (trimmed.length < MIN_REASON_LENGTH) {
    return `Reason must be at least ${MIN_REASON_LENGTH} characters.`;
  }
  if (trimmed.length > MAX_REASON_LENGTH) {
    return `Reason must be ${MAX_REASON_LENGTH} characters or fewer.`;
  }
  return "";
}
