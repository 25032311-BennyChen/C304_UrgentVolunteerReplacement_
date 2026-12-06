import { useState } from "react";
import { calculateAgreedPoints, formatDateTime } from "../utils/shiftUtils";

const statusLabels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  completed: "Completed"
};

function VolunteerRequests({
  organiserId, users, events, shifts, applications,
  setApplications, setShifts, onComplete
}) {
  const [filterStatus, setFilterStatus] = useState("pending");
  const [message, setMessage] = useState("");

  const myEvents = events.filter(event => event.organiserId === organiserId);
  const myEventIds = myEvents.map(event => event.id);
  const myShifts = shifts.filter(shift => myEventIds.includes(shift.eventId));
  const myShiftIds = myShifts.map(shift => shift.id);

  const requests = applications.filter(application =>
    myShiftIds.includes(application.shiftId) &&
    (filterStatus === "all" || application.status === filterStatus)
  );

  function updateStatus(application, shift, newStatus) {
    if (application.status !== "pending") return;

    let changes = { status: newStatus };

    if (newStatus === "approved") {
      const filled = applications.filter(item =>
        item.shiftId === shift.id &&
        (item.status === "approved" || item.status === "completed")
      ).length;

      if (filled >= shift.capacity) {
        setMessage("This shift is already full.");
        return;
      }

      if (new Date(shift.startAt) <= new Date()) {
        setMessage("This shift has already started.");
        return;
      }

      const isReplacement = application.isReplacement && shift.replacementNeeded;
      changes = {
        ...changes,
        isReplacement,
        agreedPoints: calculateAgreedPoints(shift, isReplacement)
      };

      if (shift.replacementNeeded && (isReplacement || filled + 1 === shift.capacity)) {
        setShifts(previous => previous.map(item =>
          item.id === shift.id ? { ...item, replacementNeeded: false } : item
        ));
      }
    }

    setApplications(previous => previous.map(item =>
      item.id === application.id ? { ...item, ...changes } : item
    ));
    setMessage(`Request ${newStatus}.`);
  }

  return (
    <main className="volunteer-requests">
      <div className="requests-heading">
        <h1>Volunteer Requests</h1>
        <p>Review and manage volunteer applications for your events.</p>
      </div>

      <div className="requests-filter">
        <label htmlFor="request-status">Filter by status</label>
        <select id="request-status" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {message && <p className="requests-feedback" role="status">{message}</p>}
      {requests.length === 0 && <p className="requests-empty">No applications found.</p>}

      {requests.map(application => {
        const shift = myShifts.find(item => item.id === application.shiftId);
        const event = myEvents.find(item => item.id === shift.eventId);
        const volunteer = users.find(item => item.id === application.volunteerId);
        const name = volunteer?.name || application.volunteerId;
        const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
        const skills = volunteer?.skills || [];

        return (
          <article className="request-card" key={application.id}>
            <div className="request-card-header">
              <div className="request-identity">
                <span className="request-avatar" aria-hidden="true">{initials}</span>
                <div>
                  <h2>{name}</h2>
                  <p>Volunteer ID: {application.volunteerId}</p>
                </div>
              </div>
              <span className={`request-status request-status--${application.status}`}>
                {statusLabels[application.status] || application.status}
              </span>
            </div>

            <div className="request-skills">
              <p>Skills</p>
              {skills.length > 0 ? (
                <ul aria-label="Skills">
                  {skills.map(skill => <li key={skill}>{skill}</li>)}
                </ul>
              ) : (
                <p>None listed</p>
              )}
            </div>

            <div className="request-shift">
              <h3><span aria-hidden="true">▦</span>{event.title}</h3>
              <p><span aria-hidden="true">▤</span>{shift.roleName}</p>
              <p>
                <span aria-hidden="true">◷</span>
                {formatDateTime(shift.startAt)} – {formatDateTime(shift.endAt)} SGT
              </p>
            </div>

            {application.status === "pending" && (
              <div className="request-actions">
                <button type="button" className="oh-button oh-danger request-reject" onClick={() => updateStatus(application, shift, "rejected")}>
                  Reject
                </button>
                <button type="button" className="oh-button oh-primary" onClick={() => updateStatus(application, shift, "approved")}>
                  <span aria-hidden="true">✓ </span>Approve
                </button>
              </div>
            )}

            {application.status === "approved" && (
              <div className="request-actions">
                <button type="button" className="oh-button oh-primary" onClick={() => setMessage(onComplete(application.id).message)}>
                  Verify completed shift
                </button>
              </div>
            )}
          </article>
        );
      })}
    </main>
  );
}

export default VolunteerRequests;
