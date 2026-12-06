import { useState } from "react";
import {
  MAX_REASON_LENGTH,
  formatDateTime,
  getApplicationPoints,
  getBonusPoints,
  hasShiftEnded,
  hasShiftStarted,
  validateWithdrawalReason,
} from "../utils/shiftUtils";

// Volunteer > My Shifts page.
// This file holds the page plus its two child components:
//   MyShiftsPage -> ShiftRecordCard (one per application) -> WithdrawForm

// Reusable feedback banner. feedback = { type: "success" | "error", message: string } or null.
function FeedbackMessage({ feedback, onDismiss }) {
  if (!feedback) return null;

  const isError = feedback.type === "error";

  return (
    <p className={isError ? "ms-feedback ms-feedback--error" : "ms-feedback"} role={isError ? "alert" : "status"}>
      <strong>{isError ? "Error: " : "Success: "}</strong>
      {feedback.message}{" "}
      {onDismiss && (
        <button type="button" className="oh-button" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </p>
  );
}

const STATUS_LABELS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  completed: "Completed",
};

// Withdrawal is only allowed for approved shifts that have not started yet.
export function canWithdraw(application, shift, now = new Date()) {
  return application.status === "approved" && !hasShiftStarted(shift, now);
}

// Label shown to the volunteer (adds time-based detail to "approved").
function getDisplayStatus(application, shift, now = new Date()) {
  if (application.status !== "approved") {
    return STATUS_LABELS[application.status] || application.status;
  }
  if (hasShiftEnded(shift, now)) return "Approved - awaiting completion verification";
  if (hasShiftStarted(shift, now)) return "Approved - in progress";
  return "Approved";
}

const STATUS_FILTERS = [
  "all",
  "pending",
  "approved",
  "rejected",
  "withdrawn",
  "completed",
];

// Two-step withdrawal: (1) enter + validate a reason, (2) confirm.
// Props:
//   applicationId - used to build unique input ids
//   shiftLabel    - text such as "Visitor Guide - Campus Open House"
//   onConfirm     - function(reason) called only after the volunteer confirms
//   onCancel      - function() closes the form
function WithdrawForm({ applicationId, shiftLabel, onConfirm, onCancel }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState("form"); // "form" | "confirm"

  const inputId = `withdraw-reason-${applicationId}`;

  function handleReasonChange(e) {
    setReason(e.target.value);
    if (error) setError(""); // clear the error as soon as the user edits
  }

  function handleSubmit(e) {
    e.preventDefault();
    const message = validateWithdrawalReason(reason);
    if (message) {
      setError(message);
      return;
    }
    setStep("confirm");
  }

  function handleConfirm() {
    onConfirm(reason.trim());
  }

  if (step === "confirm") {
    return (
      <div className="ms-withdraw-form">
        <p>
          <strong>Are you sure you want to withdraw from {shiftLabel}?</strong>
        </p>
        <p>Your reason: {reason.trim()}</p>
        <p>
          The shift will be released immediately so other volunteers can apply.
          This cannot be undone.
        </p>
        <div className="ms-actions">
          <button type="button" className="oh-button" onClick={() => setStep("form")}>
            Go back
          </button>
          <button type="button" className="oh-button oh-danger ms-withdraw-button" onClick={handleConfirm}>
            Yes, withdraw
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="ms-withdraw-form" onSubmit={handleSubmit} noValidate>
      <p>
        <label htmlFor={inputId}>Reason for withdrawing (required)</label>
      </p>
      <textarea
        id={inputId}
        rows={3}
        value={reason}
        onChange={handleReasonChange}
        placeholder="e.g. I have a clashing exam paper."
        aria-invalid={Boolean(error)}
        aria-describedby={error ? inputId + "-error" : undefined}
      />
      <p className="ms-character-count">{reason.trim().length}/{MAX_REASON_LENGTH} characters</p>
      {error && <p id={inputId + "-error"} className="ms-field-error" role="alert">{error}</p>}
      <div className="ms-actions">
        <button type="button" className="oh-button" onClick={onCancel}>Cancel</button>
        <button type="submit" className="oh-button oh-primary">Continue</button>
      </div>
    </form>
  );
}

// One row in the My Shifts list (reusable for every status).
// Props:
//   record            - { application, shift, event }
//   isWithdrawing     - boolean, true when this card's withdraw form is open
//   onStartWithdraw   - function(applicationId)
//   onCancelWithdraw  - function()
//   onConfirmWithdraw - function(applicationId, reason)
function ShiftRecordCard({
  record,
  isWithdrawing,
  onStartWithdraw,
  onCancelWithdraw,
  onConfirmWithdraw,
}) {
  const { application, shift, event } = record;
  const status = application.status;
  const shiftLabel = `${shift.roleName} - ${event.title}`;
  const points = getApplicationPoints(application, shift);
  const bonus = getBonusPoints(points);
  const withdrawable = canWithdraw(application, shift);

  function handleStartWithdraw() {
    onStartWithdraw(application.id);
  }

  function handleConfirm(reason) {
    onConfirmWithdraw(application.id, reason);
  }

  return (
    <li className="ms-card">
      <div className="ms-card-heading">
        <div>
          <h2>{event.title}</h2>
          <p className="ms-role">{shift.roleName}</p>
        </div>
        <span className={`ms-badge ms-badge--${status}`}>{getDisplayStatus(application, shift)}</span>
      </div>

      <div className="ms-shift-details">
        <p><span aria-hidden="true">⌖</span> {event.location}</p>
        <p>
          <span aria-hidden="true">▦</span> {formatDateTime(shift.startAt)} – {formatDateTime(shift.endAt)} SGT
        </p>
        {application.isReplacement && <p>Replacement shift</p>}
      </div>

      {status === "pending" && (
        <p className="ms-note ms-note--pending">Waiting for the organiser to review your application.</p>
      )}

      {status === "rejected" && (
        <p className="ms-note">The organiser did not approve this application. You can apply for other shifts.</p>
      )}

      {status === "approved" && (
        <>
          <div className="ms-card-footer">
            <div className="ms-points">
              <span className="ms-points-icon" aria-hidden="true">◇</span>
              <div>
                <p>Points on completion</p>
                <strong>{points} points</strong>
                {bonus > 0 && <p className="ms-point-detail">Includes +{bonus} urgent replacement bonus</p>}
              </div>
            </div>

            {withdrawable && !isWithdrawing && (
              <button type="button" className="oh-button oh-danger ms-withdraw-button" onClick={handleStartWithdraw}>
                Withdraw from shift
              </button>
            )}
          </div>

          {withdrawable && isWithdrawing && (
            <WithdrawForm
              applicationId={application.id}
              shiftLabel={shiftLabel}
              onConfirm={handleConfirm}
              onCancel={onCancelWithdraw}
            />
          )}

          {!withdrawable && hasShiftStarted(shift) && (
            <p className="ms-note">Withdrawal is closed because this shift has already started.</p>
          )}
        </>
      )}

      {status === "withdrawn" && (
        <div className="ms-note">
          <p>Your reason: {application.withdrawalReason || "-"}</p>
          <p>This shift was released so other volunteers can apply.</p>
        </div>
      )}

      {status === "completed" && (
        <div className="ms-points ms-points--completed">
          <span className="ms-points-icon" aria-hidden="true">◇</span>
          <div>
            <p>Points awarded</p>
            <strong>+{application.awardedPoints} points</strong>
            <p className="ms-point-detail">Completed on {formatDateTime(application.completedAt)}</p>
          </div>
        </div>
      )}
    </li>
  );
}

// Volunteer > My Shifts
// Props:
//   currentUser  - the logged-in (mock) volunteer
//   applications, shifts, events - shared arrays owned by App
//   onWithdraw   - function(applicationId, reason) => { ok, message }
function MyShiftsPage({ currentUser, applications, shifts, events, onWithdraw }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Join each of this volunteer's applications with its shift and event.
  const records = applications
    .filter((a) => a.volunteerId === currentUser.id)
    .map((application) => {
      const shift = shifts.find((s) => s.id === application.shiftId);
      const event = shift ? events.find((e) => e.id === shift.eventId) : undefined;
      return { application, shift, event };
    })
    .filter((r) => r.shift && r.event)
    .sort((a, b) => new Date(a.shift.startAt) - new Date(b.shift.startAt));

  const counts = records.reduce(
    (acc, r) => ({
      ...acc,
      [r.application.status]: (acc[r.application.status] || 0) + 1,
    }),
    { all: records.length }
  );

  const visibleRecords =
    statusFilter === "all"
      ? records
      : records.filter((r) => r.application.status === statusFilter);

  function handleFilterChange(e) {
    setStatusFilter(e.target.value);
    setWithdrawingId(null);
  }

  function handleStartWithdraw(applicationId) {
    setFeedback(null);
    setWithdrawingId(applicationId);
  }

  function handleCancelWithdraw() {
    setWithdrawingId(null);
  }

  function handleConfirmWithdraw(applicationId, reason) {
    const result = onWithdraw(applicationId, reason);
    setFeedback({ type: result.ok ? "success" : "error", message: result.message });
    if (result.ok) setWithdrawingId(null);
  }

  return (
    <main className="my-shifts-page">
      <div className="ms-heading">
        <h1>My Shifts</h1>
        <p>Track your volunteer applications and manage your commitments.</p>
      </div>

      <dl className="ms-summary" aria-label="Application summary">
        {[
          { status: "pending", icon: "◷" },
          { status: "approved", icon: "✓" },
          { status: "completed", icon: "◇" }
        ].map(({ status, icon }) => (
          <div className={`ms-summary-card ms-summary-card--${status}`} key={status}>
            <dt><span aria-hidden="true">{icon}</span>{STATUS_LABELS[status]}</dt>
            <dd>{counts[status] || 0}</dd>
          </div>
        ))}
      </dl>

      <div className="ms-filter">
        <label htmlFor="status-filter">Filter by status</label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={handleFilterChange}
        >
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}{" "}
              ({counts[status] || 0})
            </option>
          ))}
        </select>
      </div>

      <FeedbackMessage feedback={feedback} onDismiss={() => setFeedback(null)} />

      {records.length === 0 && (
        <p className="ms-empty">You have not applied for any shifts yet. Visit Find Events to get started.</p>
      )}

      {records.length > 0 && visibleRecords.length === 0 && (
        <p className="ms-empty">No {statusFilter} shifts to show.</p>
      )}

      {visibleRecords.length > 0 && (
        <ul className="ms-list">
          {visibleRecords.map((record) => (
            <ShiftRecordCard
              key={record.application.id}
              record={record}
              isWithdrawing={withdrawingId === record.application.id}
              onStartWithdraw={handleStartWithdraw}
              onCancelWithdraw={handleCancelWithdraw}
              onConfirmWithdraw={handleConfirmWithdraw}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

export default MyShiftsPage;
