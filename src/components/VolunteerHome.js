import { useState } from "react";

function VolunteerHome({ volunteerId, events, shifts, applications, setApplications }) {
    function timeLabel(value) {
        return new Date(value).toLocaleTimeString("en-GB", {
            timeZone: "Asia/Singapore",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    const shiftList = shifts.map(shift => {
        const event = events.find(event => event.id === shift.eventId);

        return {
            shiftId: shift.id,
            shiftName: event?.title || "Unknown event",
            shiftRole: shift.roleName,
            startAt: shift.startAt,
            date: new Date(shift.startAt).toLocaleDateString("en-CA", {
                timeZone: "Asia/Singapore"
            }),
            startTime: timeLabel(shift.startAt),
            endTime: timeLabel(shift.endAt),
            capacity: shift.capacity,
            isReplacement: shift.replacementNeeded
        };
    });

    const [search, setSearch] = useState("");

    const formatDate = (date) => {
        return new Date(date + "T00:00:00").toLocaleDateString(
            "en-SG",
            { day: "numeric", month: "long", year: "numeric" }
        );
    };

    const applyForShift = (shift) => {
        const shiftDate = new Date(shift.startAt);

        if (shiftDate <= new Date()) {
            alert("This shift has already started or expired")
            return;
        }

        const alreadyApplied = applications.some((application) =>
            application.volunteerId === volunteerId &&
            application.shiftId === shift.shiftId &&
            ["pending", "approved", "completed"].includes(application.status)
        );

        if (alreadyApplied) {
            alert("You have already applied for this shift")
            return;
        }

        const acceptedCount = applications.filter((application) =>
            application.shiftId === shift.shiftId &&
            ["approved", "completed"].includes(application.status)
        ).length;

        if (acceptedCount >= shift.capacity) {
            alert("This shift is already full")
            return;
        }

        const newApplication = {
            id: crypto.randomUUID(),
            volunteerId,
            shiftId: shift.shiftId,
            status: "pending",
            appliedAt: new Date().toISOString(),
            isReplacement: shift.isReplacement,
            withdrawalReason: "",
            agreedPoints: null,
            awardedPoints: 0,
            completedAt: null
        };

        setApplications(previous => [...previous, newApplication]);
        alert("Application submitted!")
    };

    const filteredShifts = shiftList.filter((shift) =>
        shift.shiftName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <h1>Find Shifts</h1>
            <h3>Help an event by signing up for available shifts</h3>
            <input placeholder="Search shifts..." value={search} onChange={(e) => setSearch(e.target.value)} />

            <h2>Available Shifts</h2>

            {filteredShifts.filter(shift => !shift.isReplacement).map((shift) => {

                const acceptedCount = applications.filter((application) =>
                    application.shiftId === shift.shiftId &&
                    ["approved", "completed"].includes(application.status)
                ).length;

                const full = acceptedCount >= shift.capacity;

                const expired = new Date(shift.startAt) <= new Date();

                return (
                    <div key={shift.shiftId}>
                        <h4>{shift.shiftName}</h4>
                        <p>Role: {shift.shiftRole}</p>
                        <p>Date: {formatDate(shift.date)}</p>
                        <p>Time: {shift.startTime} - {shift.endTime}</p>
                        <p>Capacity: {acceptedCount}/{shift.capacity}</p>

                        <button disabled={full || expired} onClick={() => applyForShift(shift)}>Apply for Shift</button>
                    </div>
                );
            })}


            <br /><hr />


            <h2>Replacement Board</h2>

            {filteredShifts.filter(shift => shift.isReplacement).map((shift) => (
                <div key={shift.shiftId}>
                    <h4>{shift.shiftName}</h4>
                    <p>Role: {shift.shiftRole}</p>
                    <p>Date: {formatDate(shift.date)}</p>
                    <p>Time: {shift.startTime} - {shift.endTime}</p>

                    <button
                        onClick={() => applyForShift(shift)}
                        disabled={
                            new Date(shift.startAt) <= new Date() ||
                            applications.filter(application =>
                                application.shiftId === shift.shiftId &&
                                ["approved", "completed"].includes(application.status)
                            ).length >= shift.capacity
                        }
                    >
                        Apply for Replacement
                    </button>
                    <hr />
                </div>
            ))}
        </div>
    );
}

export default VolunteerHome;
