import { useState } from "react";
import volunteerHero from "../assets/volunteer-hero.png";
import { getPriority, hasShiftStarted } from "../utils/shiftUtils";

const dateFormat = new Intl.DateTimeFormat("en-SG", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Singapore"
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit", minute: "2-digit", timeZone: "Asia/Singapore"
});

function VolunteerHome({ volunteerId, events, shifts, applications, setApplications }) {
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const now = new Date();

  const matchingShifts = shifts.flatMap(shift => {
    const event = events.find(item => item.id === shift.eventId);
    if (!event || !event.title.toLowerCase().includes(search.trim().toLowerCase())) return [];

    const requests = applications.filter(application => application.shiftId === shift.id);
    const filled = requests.filter(application =>
      application.status === "approved" || application.status === "completed"
    ).length;
    const applied = requests.some(application =>
      application.volunteerId === volunteerId &&
      ["pending", "approved", "completed"].includes(application.status)
    );
    const expired = hasShiftStarted(shift, now);
    const remaining = Math.max(0, shift.capacity - filled);

    return [{ shift, event, filled, remaining, applied, expired }];
  });
  const regularShifts = matchingShifts.filter(item => !item.shift.replacementNeeded);
  const replacements = matchingShifts
    .filter(item => item.shift.replacementNeeded && !item.expired && item.remaining > 0)
    .sort((first, second) => Date.parse(first.shift.startAt) - Date.parse(second.shift.startAt));

  function apply(item) {
    const { shift, applied, remaining } = item;

    if (hasShiftStarted(shift)) {
      setMessage("This shift has already started.");
      return;
    }

    if (applied || remaining === 0) return;

    const application = {
      id: crypto.randomUUID(),
      volunteerId,
      shiftId: shift.id,
      status: "pending",
      appliedAt: new Date().toISOString(),
      isReplacement: shift.replacementNeeded,
      withdrawalReason: "",
      agreedPoints: null,
      awardedPoints: 0,
      completedAt: null
    };

    setApplications(previous => [...previous, application]);
    setMessage("Application submitted for " + shift.roleName + ". Track it in My Shifts.");
  }

  function schedule(shift) {
    const start = new Date(shift.startAt);
    const end = new Date(shift.endAt);
    const firstDay = dateFormat.format(start);
    const lastDay = dateFormat.format(end);

    return (
      <div className="find-schedule">
        <p><span aria-hidden="true">▦</span> {firstDay}{firstDay !== lastDay && " – " + lastDay}</p>
        <p><span aria-hidden="true">◷</span> {timeFormat.format(start)} – {timeFormat.format(end)} SGT</p>
      </div>
    );
  }

  return (
    <main className="volunteer-home">
      <div className="find-hero">
        <div>
          <h1>Find your next volunteering opportunity.</h1>
          <p>Discover available shifts, support your community and help events succeed.</p>
        </div>
        <img src={volunteerHero} alt="" />
      </div>

      <label className="find-search">
        <span aria-hidden="true" className="find-search-icon" />
        <span className="sr-only">Search shifts by event name</span>
        <input
          type="search"
          placeholder="Search shifts by event name..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </label>

      {message && <p className="find-message" role="status">{message}</p>}

      <section aria-labelledby="find-shifts-heading">
        <div className="find-section-heading">
          <h2 id="find-shifts-heading">Available Shifts</h2>
          <span>{regularShifts.length} {regularShifts.length === 1 ? "shift" : "shifts"}</span>
        </div>

        {regularShifts.length === 0 && <p className="find-empty">No shifts match your search.</p>}

        <div className="find-grid">
          {regularShifts.map(item => {
            const { shift, event, filled, remaining, expired, applied } = item;
            const full = remaining === 0;
            const unavailable = expired || full || applied;
            let buttonLabel = "Apply for Shift";
            if (expired) buttonLabel = "Shift expired";
            else if (applied) buttonLabel = "Already applied";
            else if (full) buttonLabel = "Shift full";

            return (
              <article key={shift.id} className="find-card">
                <div className="find-card-header">
                  <span className="find-shift-icon" aria-hidden="true">▦</span>
                  <div>
                    <h3>{event.title}</h3>
                    <p className="find-role">{shift.roleName}</p>
                  </div>
                  <span className={expired || full ? "find-badge find-badge--closed" : "find-badge"}>
                    {expired ? "Expired" : full ? "Full" : "Available"}
                  </span>
                </div>

                {schedule(shift)}
                <p className="find-occupancy">{filled} of {shift.capacity} places filled</p>
                <progress value={filled} max={shift.capacity} aria-label={shift.roleName + " staffing"} />
                <p className="find-remaining">{remaining} {remaining === 1 ? "place" : "places"} remaining</p>

                <button type="button" className="oh-button oh-primary find-apply" disabled={unavailable} onClick={() => apply(item)}>
                  {buttonLabel}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="find-replacements" aria-labelledby="find-replacement-heading">
        <h2 id="find-replacement-heading">Replacement Board</h2>
        <p>Help fill vacancies left by volunteers who have withdrawn.</p>

        {replacements.length === 0 && <p className="find-empty">No replacement shifts match your search.</p>}

        {replacements.map(item => {
          const { shift, event, applied } = item;
          const { priority, points } = getPriority(shift.startAt, now);

          return (
            <article className="find-replacement-card" key={shift.id}>
              <div className="find-replacement-banner">
                <strong>Replacement needed</strong>
                <span>{priority} · {points} pts</span>
              </div>
              <div className="find-replacement-body">
                <div className="find-card-header">
                  <span className="find-shift-icon" aria-hidden="true">▦</span>
                  <div>
                    <h3>{event.title}</h3>
                    <p className="find-role">{shift.roleName}</p>
                  </div>
                </div>
                {schedule(shift)}
                <button type="button" className="oh-button oh-primary" disabled={applied} onClick={() => apply(item)}>
                  {applied ? "Already applied" : "Apply for Replacement"}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default VolunteerHome;
