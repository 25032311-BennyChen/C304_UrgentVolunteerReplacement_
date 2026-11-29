import { useState } from "react";
import OrganiserHome from "./OrganiserHome";

// test for the volunteer request( will be removed afterwards )
const organiserId = "U01";

const applications = [
  { id: "A01", shiftId: "S01", volunteerId: "U02", status: "approved" },
  { id: "A02", shiftId: "S01", volunteerId: "U03", status: "pending" }
];

function App() {
  const [events, setEvents] = useState([
    {
      id: "E01",
      organiserId: "U01",
      title: "Community Food Packing",
      description: "Pack grocery bags for neighbourhood households.",
      location: "Community Hall",
      startDate: "2027-01-09",
      endDate: "2027-01-09"
    },
    {
      id: "E02",
      organiserId: "U01",
      title: "Campus Open House",
      description: "Welcome visitors and guide them around campus.",
      location: "Visitor Centre",
      startDate: "2027-01-16",
      endDate: "2027-01-16"
    }
  ]);

  const [shifts, setShifts] = useState([
    {
      id: "S01",
      eventId: "E01",
      roleName: "Packing crew",
      startAt: "2027-01-09T09:00:00+08:00",
      endAt: "2027-01-09T12:00:00+08:00",
      capacity: 3,
      replacementNeeded: false
    }
  ]);

  return (
    <OrganiserHome
      organiserId={organiserId}
      events={events}
      setEvents={setEvents}
      shifts={shifts}
      setShifts={setShifts}
      applications={applications}
    />
  );
}

export default App;
