import { useState } from "react"

function VolunteerHome() {
    const shiftList = [
        { shiftId: 1, shiftName: "RP Open House", shiftRole: "Visitor Guide", date: "2026-11-08", startTime: "11:00", endTime: "16:00", capacity: 5 },
        { shiftId: 2, shiftName: "Campus Sports Day", shiftRole: "Registration Assistant", date: "2026-11-16", startTime: "13:00", endTime: "16:00", capacity: 2 },
        { shiftId: 3, shiftName: "Community Cleanup", shiftRole: "Logistics Assistant", date: "2026-12-11", startTime: "09:00", endTime: "13:00", capacity: 6 },
        { shiftId: 4, shiftName: "Christmas Eve Event", shiftRole: "Food Stall Vendor", date: "2026-12-24", startTime: "10:00", endTime: "18:00", capacity: 7 }
    ]

    const [search, setSearch] = useState("")

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString({day: "numeric", month: "long", year: "numeric"})
    }

    const filteredShifts = shiftList.filter((shift) => {
        return (
            shift.shiftName.toLowerCase().includes(search.toLowerCase())
        )
    })

    return (
        <div>
            <h1>Find Shifts</h1>
            <h3>Help an event by signing up for available shifts</h3>
            <input placeholder="Search shifts..." value={search} onChange={(e) => setSearch(e.target.value)} />
            
            <br/><br/>

            {filteredShifts.map((shift) => (
                <div>
                    <h4>{shift.shiftName}</h4>
                    <p>Role: {shift.shiftRole}</p>
                    <p>Date: {formatDate(shift.date)}</p>
                    <p>Time: {shift.startTime} - {shift.endTime}</p>
                    <p>Capacity: {shift.capacity}</p>
                    <button>Apply for Shift</button>
                    <br/><br/>
                </div>
            ))}
        </div>
    )
}

export default VolunteerHome;