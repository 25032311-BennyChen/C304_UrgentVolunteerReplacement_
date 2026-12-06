function Navbar({ role, page, setPage }) {
  const organiserPages = [
    { id: "OrganiserHome", label: "Home" },
    { id: "OrganiserDashboard", label: "Dashboard" },
    { id: "VolunteerRequests", label: "Volunteer Requests" }
  ];
  const volunteerPages = [
    { id: "VolunteerHome", label: "Find Events" },
    { id: "my-shifts", label: "My Shifts" },
    { id: "rewards", label: "Points & Rewards" }
  ];
  const pages = role === "organiser" ? organiserPages : volunteerPages;

  return (
    <nav className="sr-nav" aria-label="Main navigation">
      {[...pages, { id: "profile", label: "Profile" }].map(item => (
        <button
          key={item.id}
          type="button"
          aria-current={page === item.id ? "page" : undefined}
          onClick={() => setPage(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default Navbar;
