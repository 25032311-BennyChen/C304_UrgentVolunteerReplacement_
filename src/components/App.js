import { useState } from "react";
import OrganiserHome from "./OrganiserHome";
import OrganiserDashboard from "./OrganiserDashboard";

// test for the volunteer request( will be removed afterwards )
const organiserId = "U01";

const applications = [
  { id: "A01", shiftId: "S01", volunteerId: "U02", status: "approved" },
  { id: "A02", shiftId: "S01", volunteerId: "U03", status: "pending" }
];

function App() {
  const [page, setPage] = useState("home");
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
    <>
      <nav aria-label="Organiser pages">
        <button type="button" onClick={() => setPage("home")}>
          Organiser Home
        </button>
        <button type="button" onClick={() => setPage("dashboard")}>
          Organiser Dashboard
        </button>
      </nav>

      {page === "dashboard" ? (
        <OrganiserDashboard organiserId={organiserId} events={events} shifts={shifts} applications={applications}/>
      ) : (
        <OrganiserHome
          organiserId={organiserId}
          events={events}
          setEvents={setEvents}
          shifts={shifts}
          setShifts={setShifts}
          applications={applications}
        />
      )}
    </>
  );
}

export default App;
