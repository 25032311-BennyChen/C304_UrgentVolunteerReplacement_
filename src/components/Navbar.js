import {useState} from "react";

function Navbar({setPage}) {
    return (
        <nav>
            <button onClick={() => setPage("VolunteerHome")}>Find Events</button>
            <button onClick={() => setPage("VolunteerRequests")}>Volunteer Requests</button>
        </nav>
    )
}

export default Navbar