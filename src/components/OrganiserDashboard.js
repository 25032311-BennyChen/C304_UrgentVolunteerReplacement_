function OrganiserDashboard({ organiserId, events, shifts, applications }) {
    const myEvents = events.filter(event => event.organiserId === organiserId);
    // Retrieve today's date in Singapore.
    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Singapore"
    });

    const upcomingEvents = myEvents.filter(event => event.startDate >= today);
    const myEventIds = myEvents.map(event => event.id);
    const myShifts = shifts.filter(shift => myEventIds.includes(shift.eventId));
    const totalPlaces = myShifts.reduce((total, shift) => total + shift.capacity, 0);
    const myShiftIds = myShifts.map(shift => shift.id);
    const myApplications = applications.filter(application =>
        myShiftIds.includes(application.shiftId)
    );

    const filledPlaces = myApplications.filter(application =>
        application.status === "approved" || application.status === "completed"
    ).length;

    const vacantPlaces = totalPlaces - filledPlaces;
    const pendingRequests = myApplications.filter(application =>
        application.status === "pending"
    ).length;
    const filledPercent = totalPlaces === 0 ? 0 : Math.round(filledPlaces / totalPlaces * 100);
    const summaryItems = [
        { label: "My events", value: myEvents.length, symbol: "▦", color: "teal" },
        { label: "Upcoming events", value: upcomingEvents.length, symbol: "◷", color: "blue" },
        { label: "Total places", value: totalPlaces, symbol: "▤", color: "slate" },
        { label: "Filled places", value: filledPlaces, symbol: "✓", color: "green" },
        { label: "Vacant places", value: vacantPlaces, symbol: "−", color: "orange" },
        { label: "Pending requests", value: pendingRequests, symbol: "≡", color: "amber" }
    ];

    return (
        <main className="organiser-dashboard">
            <div className="dashboard-heading">
                <h1>Organiser Dashboard</h1>
                <p>Monitor your events and volunteer staffing at a glance.</p>
            </div>

            <dl className="dashboard-summary" aria-label="Event and staffing summary">
                {summaryItems.map(item => (
                    <div className={`dashboard-stat dashboard-stat--${item.color}`} key={item.label}>
                        <dt>
                            <span className="dashboard-stat-symbol" aria-hidden="true">{item.symbol}</span>
                            {item.label}
                        </dt>
                        <dd>{item.value}</dd>
                    </div>
                ))}
            </dl>

            <section className="dashboard-panel" aria-labelledby="overall-staffing">
                <h2 id="overall-staffing">Overall volunteer staffing</h2>
                {totalPlaces === 0 ? (
                    <p className="dashboard-empty">Add a volunteer shift to see staffing coverage.</p>
                ) : (
                    <div className="dashboard-overall">
                        <div className="dashboard-ring" style={{ "--coverage": Math.min(filledPercent, 100) + "%" }}>
                            <div className="dashboard-ring-label">
                                <strong>{filledPercent}%</strong>
                                <span>Filled</span>
                            </div>
                        </div>
                        <dl className="dashboard-legend">
                            <div>
                                <dt>{filledPlaces} filled</dt>
                                <dd>Assigned places</dd>
                            </div>
                            <div>
                                <dt>{vacantPlaces} vacant</dt>
                                <dd>Available places</dd>
                            </div>
                        </dl>
                    </div>
                )}
            </section>

            <section className="dashboard-panel" aria-labelledby="event-staffing">
                <h2 id="event-staffing">Staffing by event</h2>
                <p className="dashboard-section-note">Track volunteer capacity for each event.</p>

                {myEvents.length === 0 && <p className="dashboard-empty">You have no events yet.</p>}

                {myEvents.map(event => {
                    const eventShifts = myShifts.filter(shift => shift.eventId === event.id);
                    const shiftIds = eventShifts.map(shift => shift.id);
                    const capacity = eventShifts.reduce((sum, shift) => sum + shift.capacity, 0);

                    const filled = myApplications.filter(application =>
                        shiftIds.includes(application.shiftId) &&
                        (application.status === "approved" || application.status === "completed")
                    ).length;
                    const vacant = capacity - filled;
                    const fullyStaffed = vacant <= 0;
                    const coverage = fullyStaffed ? "full" : filled < capacity / 2 ? "low" : "partial";

                    return (
                        <div className="dashboard-event" key={event.id}>
                            <div className="dashboard-event-line">
                                <h3>{event.title}</h3>
                                {capacity > 0 && <span>{filled}/{capacity}</span>}
                            </div>
                            {capacity === 0 ? (
                                <p className="dashboard-empty">No shifts added yet.</p>
                            ) : (
                                <>
                                    <progress
                                        className={`dashboard-progress dashboard-progress--${coverage}`}
                                        value={filled}
                                        max={capacity}
                                        aria-label={event.title + " staffing"}
                                    />
                                    <div className="dashboard-event-line">
                                        <span>{vacant} {vacant === 1 ? "vacant place" : "vacant places"}</span>
                                        <span className={fullyStaffed ? "dashboard-full" : "dashboard-vacant"}>
                                            {fullyStaffed ? "Fully staffed" : "Volunteers needed"}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </section>
        </main>
    );
}

export default OrganiserDashboard;
