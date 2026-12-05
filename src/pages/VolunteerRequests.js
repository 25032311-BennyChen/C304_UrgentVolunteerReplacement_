
import { useState } from "react";

function VolunteerRequests() {

    const shiftList = [
        { shiftId: 1, shiftName: "RP Open House", shiftRole: "Visitor Guide", date: "2026-12-08", startTime: "11:00", endTime: "16:00", capacity: 5 },
        { shiftId: 2, shiftName: "Campus Sports Day", shiftRole: "Registration Assistant", date: "2026-12-16", startTime: "13:00", endTime: "16:00", capacity: 2 },
        { shiftId: 3, shiftName: "Community Cleanup", shiftRole: "Logistics Assistant", date: "2026-12-11", startTime: "09:00", endTime: "13:00", capacity: 6 },
        { shiftId: 4, shiftName: "Christmas Eve Event", shiftRole: "Food Stall Vendor", date: "2026-12-24", startTime: "10:00", endTime: "18:00", capacity: 7 }
    ];

    const [applications, setApplications] = useState([
        { applicationId: "1", userid: "1", name: "Jia Jie", role: "volunteer", skills: ["Communication", "Leadership"], status: "Pending", shiftAssigned: null, shiftId: 1, completedVerified: false },
        { applicationId: "2", userid: "2", name: "Benny", role: "volunteer", skills: ["First Aid", "Teamwork"], status: "Pending", shiftAssigned: null, shiftId: 2, completedVerified: false },
        { applicationId: "3", userid: "3", name: "Ahmad", role: "volunteer", skills: ["Photography", "Communication"], status: "Pending", shiftAssigned: null, shiftId: 2, completedVerified: false },
        { applicationId: "4", userid: "4", name: "we9ridgj", role: "volunteer", skills: ["Event Planning", "Management"], status: "Pending", shiftAssigned: null, shiftId: 3, completedVerified: false }
    ]);

    const [filterStatus, setFilterStatus] = useState("Pending");

    const formatDate = (date) => {
        return new Date(date + "T00:00:00").toLocaleDateString("en-SG", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const filterRequests = applications.filter((application) => {
        return filterStatus === "All" || application.status === filterStatus;
    });

    const updateStatus = (id, newStatus) => {

        const application = applications.find((application) =>
            application.applicationId === id
        );

        const shift = shiftList.find((shift) =>
            shift.shiftId === application.shiftId
        );

        if (newStatus === "Accepted") {

            const acceptedCount = applications.filter((application) =>
                application.shiftId === shift.shiftId &&
                application.status === "Accepted"
            ).length;

            if (acceptedCount >= shift.capacity) {
                alert("Cannot approve! This shift is already full.");
                return;
            }
        }

        setApplications(applications.map((application) => {

            if (application.applicationId === id) {
                return {
                    ...application,
                    status: newStatus,
                    shiftAssigned: newStatus === "Accepted" ? shift.shiftId : null
                };
            }

            return application;
        }));

        if (newStatus === "Accepted") {
            alert("Request accepted!");
        } else {
            alert("Request rejected!");
        }
    };

    const verifyCompletion = (id) => {

        setApplications(applications.map((application) => {

            if (application.applicationId === id) {

                const shift = shiftList.find((shift) =>
                    shift.shiftId === application.shiftId
                );

                const shiftEnd = new Date(
                    `${shift.date}T${shift.endTime}:00`
                );

                if (shiftEnd > new Date()) {
                    alert("This shift has not ended yet!");
                    return application;
                }

                return {
                    ...application,
                    completedVerified: true
                };
            }

            return application;
        }));

        alert("Shift completion verified! Volunteer is eligible for rewards.");
    };

    return (
        <div>
            <h1>Volunteer Requests</h1>
            <h3>Manage volunteer requests for your events</h3>

            <label htmlFor="status">Select Status:</label>
            <select
                name="status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
            >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
            </select>

            <br /><br />

            {filterRequests.length === 0 ? (
                <p>No applications found.</p>
            ) : (
                filterRequests.map((application) => {
                    const shift = shiftList.find((shift) =>
                        shift.shiftId === application.shiftId
                    );

                    return (
                        <div key={application.applicationId}>
                            <h4>{application.name}</h4>
                            <p>Volunteer ID: {application.userid}</p>
                            <p>Skills: {application.skills.join(", ")}</p>
                            <p>Shift: {shift.shiftName}</p>
                            <p>Role: {shift.shiftRole}</p>
                            <p>Date: {formatDate(shift.date)}</p>
                            <p>Time: {shift.startTime} - {shift.endTime}</p>
                            <p>Status: {application.status}</p>

                            {application.status === "Pending" && (
                                <span>
                                    <button onClick={() => updateStatus(application.applicationId, "Accepted")}>Approve</button>
                                    <button onClick={() => updateStatus(application.applicationId, "Rejected")}>Reject</button>
                                </span>
                            )}

                            {application.status === "Accepted" && (
                                <div>
                                    <p>Completion: {application.completedVerified ? "Verified" : "Not Verified"}</p>
                                    {!application.completedVerified && (<button onClick={() => verifyCompletion(application.applicationId)}>Verify Completed Shift</button>)}
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
}

export default VolunteerRequests;
