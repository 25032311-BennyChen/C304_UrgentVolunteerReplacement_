function Navbar({ role, setPage }) {
    return (
        <nav aria-label="Main navigation">
            {role === "volunteer" && (
                <>
                    <button onClick={() => setPage("VolunteerHome")}>Find Events</button>
                    <button onClick={() => setPage("my-shifts")}>My Shifts</button>
                    <button onClick={() => setPage("rewards")}>Points &amp; Rewards</button>
                </>
            )}

            {role === "organiser" && (
                <>
                    <button onClick={() => setPage("OrganiserHome")}>Organiser Home</button>
                    <button onClick={() => setPage("OrganiserDashboard")}>Organiser Dashboard</button>
                    <button onClick={() => setPage("VolunteerRequests")}>Volunteer Requests</button>
                </>
            )}

            <button onClick={() => setPage("profile")}>Profile</button>
        </nav>
    );
}

export default Navbar;