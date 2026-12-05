
import { useState } from "react";

function VolunteerHome() {

    const shiftList = [
        { shiftId: 1, shiftName: "RP Open House", shiftRole: "Visitor Guide", date: "2026-12-08", startTime: "11:00", endTime: "16:00", capacity: 5, isReplacement: false },
        { shiftId: 2, shiftName: "Campus Sports Day", shiftRole: "Registration Assistant", date: "2026-12-16", startTime: "13:00", endTime: "16:00", capacity: 2, isReplacement: false },
        { shiftId: 3, shiftName: "Community Cleanup", shiftRole: "Logistics Assistant", date: "2026-12-11", startTime: "09:00", endTime: "13:00", capacity: 6, isReplacement: false },
        { shiftId: 4, shiftName: "Christmas Eve Event", shiftRole: "Food Stall Vendor", date: "2026-12-24", startTime: "10:00", endTime: "18:00", capacity: 7, isReplacement: false },
        { shiftId: 5, shiftName: "Community Cleanup", shiftRole: "Logistics Assistant", date: "2026-12-06", startTime: "09:00", endTime: "13:00", capacity: 1, isReplacement: true }
    ];

    const volunteerId = "1";

    const [applications, setApplications] = useState([
        { applicationId: "1", volunteerId: "1", shiftId: 1, status: "Accepted" },
        { applicationId: "2", volunteerId: "2", shiftId: 2, status: "Accepted" }
    ]);

    const [search, setSearch] = useState("");

    const formatDate = (date) => {
        return new Date(date + "T00:00:00").toLocaleDateString(
            "en-SG",
            { day: "numeric", month: "long", year: "numeric" }
        );
    };

    const applyForShift = (shift) => {
        const shiftDate = new Date(`${shift.date}T${shift.startTime}:00`);

        if (shiftDate <= new Date()) {
            alert("This shift has already started or expired")
            return;
        }

        const alreadyApplied = applications.some((application) =>
            application.volunteerId === volunteerId &&
            application.shiftId === shift.shiftId &&
            application.status !== "Rejected"
        );

        if (alreadyApplied) {
            alert("You have already appleid for this shift")
            return;
        }

        const acceptedCount = applications.filter((application) =>
            application.shiftId === shift.shiftId &&
            application.status === "Accepted"
        ).length;

        if (acceptedCount >= shift.capacity) {
            alert("This shift is already full")
            return;
        }

        const newApplication = {
            applicationId: Date.now().toString(),
            volunteerId: volunteerId,
            shiftId: shift.shiftId,
            status: "Pending"
        };

        setApplications([...applications, newApplication]);
        alert("Application submitted!")
    };

    const filteredShifts = shiftList.filter((shift) =>
        shift.shiftName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <h1>Find Shifts</h1>
            <h3>Help an event by signing up for available shifts</h3>
            <input placeholder="Search shifts..." value={search} onChange={(e) => setSearch(e.target.value)}/>

            <h2>Available Shifts</h2>

            {filteredShifts.filter(shift => !shift.isReplacement).map((shift) => {

                const acceptedCount = applications.filter((application) =>
                    application.shiftId === shift.shiftId &&
                    application.status === "Accepted"
                ).length;

                const full = acceptedCount >= shift.capacity;

                const expired = new Date(
                    `${shift.date}T${shift.startTime}:00`
                ) <= new Date();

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


            <br/><hr/>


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
                            new Date(`${shift.date}T${shift.startTime}:00`) <= new Date() ||
                            applications.filter(application =>
                                application.shiftId === shift.shiftId &&
                                application.status === "Accepted"
                            ).length >= shift.capacity
                        }
                    >
                        Apply for Replacement
                    </button>
                    <hr/>
                </div>
            ))}
        </div>
    );
}

export default VolunteerHome;
