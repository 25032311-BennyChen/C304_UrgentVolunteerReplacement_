import { useState } from "react";

function VolunteerRequests() {
    const shiftList = [
        { shiftId: 1, shiftName: "RP Open House", shiftRole: "Visitor Guide", date: "2026-11-08", startTime: "11:00", endTime: "16:00", capacity: 5 },
        { shiftId: 2, shiftName: "Campus Sports Day", shiftRole: "Registration Assistant", date: "2026-11-16", startTime: "13:00", endTime: "16:00", capacity: 2 },
        { shiftId: 3, shiftName: "Community Cleanup", shiftRole: "Logistics Assistant", date: "2026-12-11", startTime: "09:00", endTime: "13:00", capacity: 6 },
        { shiftId: 4, shiftName: "Christmas Eve Event", shiftRole: "Food Stall Vendor", date: "2026-12-24", startTime: "10:00", endTime: "18:00", capacity: 7 }
    ]

    const [applications, setApplications] = useState([
        { applicationId: "1", userid: "1", name: "Jia Jie", role: "volunteer", skills: ["Communication", "Leadership"], status: "Pending", shiftAssigned: null, shiftId: 1 },
        { applicationId: "2", userid: "2", name: "Benny", role: "volunteer", skills: ["First Aid", "Teamwork"], status: "Pending", shiftAssigned: null, shiftId: 2 },
        { applicationId: "3", userid: "3", name: "Ahmad", role: "volunteer", skills: ["Photography", "Communication"], status: "Pending", shiftAssigned: null, shiftId: 2 },
        { applicationId: "4", userid: "4", name: "we9ridgj", role: "volunteer", skills: ["Event Planning", "Management"], status: "Pending", shiftAssigned: null, shiftId: 3 }
    ]);

    const [filterStatus, setFilterStatus] = useState("Pending");

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString({ day: "numeric", month: "long", year: "numeric" })
    }

    const filterRequests = applications.filter((user) => {
        return filterStatus === "All" || user.status === filterStatus;
    })

    const updateStatus = (id, newStatus) => {
        setApplications(applications.map((application) => {
            if (application.applicationId === id) {
                return { ...application, status: newStatus };
            }

            return application;
        }));
    };

    return (
        <div>
            <h1>Volunteer Requests</h1>
            <h3>Manage volunteer requests for your events</h3>
            <label htmlFor="status">Select Status:</label>
            <select name="status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option>All</option>
                <option>Pending</option>
                <option>Accepted</option>
                <option>Rejected</option>
            </select>

            <br /><br />

            {filterRequests.map((application) => {
                const shift = shiftList.find((shift) => shift.shiftId === application.shiftId);
                
                return (
                    <div>
                        <h4>{application.name}</h4>
                        <p>Shift: {shift.shiftName}</p>
                        <p>Role: {shift.shiftRole}</p>
                        <p>Date: {formatDate(shift.date)}</p>
                        <p>Time: {shift.startTime} - {shift.endTime}</p>
                        <p>Status: {application.status}</p>
                        {application.status === "Pending" && (
                            <span>
                                <button onClick={() => {
                                    updateStatus(application.applicationId, "Accepted")
                                    alert("Request accepted!")
                                }}>Approve</button>
                                <button onClick={() => {
                                    updateStatus(application.applicationId, "Rejected")
                                    alert("Request accepted!")
                                }}>Reject</button>
                            </span>
                        )}
                        <br />
                    </div>
                )
            })}
        </div>

    )
}

export default VolunteerRequests;