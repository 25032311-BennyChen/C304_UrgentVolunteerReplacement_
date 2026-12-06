
import { useState } from "react";
import { calculateAgreedPoints, formatDateTime } from "../utils/shiftUtils";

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
    <main>
      <h1>Volunteer Requests</h1>

      <label>
        Filter by status
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
          <option value="completed">Completed</option>
        </select>
      </label>

      {message && <p role="status">{message}</p>}
      {requests.length === 0 && <p>No applications found.</p>}

      {requests.map(application => {
        const shift = myShifts.find(item => item.id === application.shiftId);
        const event = myEvents.find(item => item.id === shift.eventId);
        const volunteer = users.find(item => item.id === application.volunteerId);

        return (
          <article key={application.id}>
            <h2>{volunteer?.name || application.volunteerId}</h2>
            <p>Volunteer ID: {application.volunteerId}</p>
            <p>Skills: {volunteer?.skills?.join(", ") || "None listed"}</p>
            <p>{event.title} · {shift.roleName}</p>
            <p>{formatDateTime(shift.startAt)} to {formatDateTime(shift.endAt)}</p>
            <p>Status: {application.status}</p>

            {application.status === "pending" && (
              <>
                <button onClick={() => updateStatus(application, shift, "approved")}>
                  Approve
                </button>
                <button onClick={() => updateStatus(application, shift, "rejected")}>
                  Reject
                </button>
              </>
            )}

            {application.status === "approved" && (
              <button onClick={() => setMessage(onComplete(application.id).message)}>
                Verify completed shift
              </button>
            )}
          </article>
        );
      })}
    </main>
  );
}

export default VolunteerRequests;