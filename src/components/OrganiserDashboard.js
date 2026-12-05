function OrganiserDashboard({ organiserId, events, shifts, applications }) {
    const myEvents = events.filter(event => event.organiserId === organiserId);
    // Retrieve today's date in Singapore 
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

    return (
        <main>
            <h1>Organiser Dashboard</h1>
            <p>My events: {myEvents.length}</p>
            <p>Upcoming events: {upcomingEvents.length}</p>
            <p>Total volunteer places: {totalPlaces}</p>
            <p>Filled places: {filledPlaces}</p>
            <p>Vacant places: {vacantPlaces}</p>
            <p>Pending requests: {pendingRequests}</p>
            <h2>Staffing by event</h2>

            {myEvents.length === 0 && <p>You have no events yet.</p>}

            {myEvents.map(event => {
                const eventShifts = myShifts.filter(shift => shift.eventId === event.id);
                const shiftIds = eventShifts.map(shift => shift.id);
                const capacity = eventShifts.reduce((sum, shift) => sum + shift.capacity, 0);

                const filled = myApplications.filter(application =>
                    shiftIds.includes(application.shiftId) &&
                    (application.status === "approved" || application.status === "completed")
                ).length;

                return (
                    <section key={event.id}>
                        <h3>{event.title}</h3>
                        {eventShifts.length === 0 ? (
                            <p>No shifts added yet.</p>
                        ) : (
                            <p>{filled} of {capacity} places filled · {capacity - filled} vacant</p>
                        )}
                    </section>
                );
            })}
        </main>
    );
}

export default OrganiserDashboard;