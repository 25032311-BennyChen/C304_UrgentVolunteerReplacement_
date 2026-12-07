import { useState } from "react";

const dateFormatter = new Intl.DateTimeFormat("en-SG", {
  timeZone: "Asia/Singapore", day: "numeric", month: "long", year: "numeric"
});
const timeFormatter = new Intl.DateTimeFormat("en-SG", {
  timeZone: "Asia/Singapore", hour: "numeric", minute: "2-digit", hour12: true
});

function eventDate(value) {
  return dateFormatter.format(new Date(value + "T00:00:00+08:00"));
}

function shiftSchedule(shift) {
  const start = new Date(shift.startAt);
  const end = new Date(shift.endAt);
  const firstDay = dateFormatter.format(start);
  const lastDay = dateFormatter.format(end);
  const startTime = timeFormatter.format(start);
  const endTime = timeFormatter.format(end);

  if (firstDay === lastDay) {
    return firstDay + " · " + startTime + " – " + endTime;
  }

  return firstDay + ", " + startTime + " – " + lastDay + ", " + endTime;
}

function OrganiserHome({
  organiserId,
  events,
  setEvents,
  shifts,
  setShifts,
  applications
}) {
  const [showForm, setShowForm] = useState(false);
  const [eventName, setEventName] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [editingEventId, setEditingEventId] = useState(null);
  const [addingShiftEventId, setAddingShiftEventId] = useState(null);
  const [eventDescription, setEventDescription] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [shiftRole, setShiftRole] = useState("");
  const [shiftCapacity, setShiftCapacity] = useState("1");
  const [shiftStart, setShiftStart] = useState("");
  const [shiftEnd, setShiftEnd] = useState("");
  const [editingShiftId, setEditingShiftId] = useState(null);
  const myEvents = events.filter(event => event.organiserId === organiserId);
  
  // calculates number of filled places for a particular shift
  function countFilledPlaces(shiftId) {
    // check whether the application belongs to interested spcific shift 
    // and keep approved or completed application 
    return applications.filter(application =>
      application.shiftId === shiftId &&
      (application.status === "approved" || application.status === "completed")
    ).length;
  }
  
  // function to open the shift form for adding or editing a shift
  // when adding shift, only pass eventid, when editing shift, pass both eventid and shift object
  function openShiftForm(eventId, shift = null) {
    setAddingShiftEventId(eventId);
    setEditingShiftId(shift ? shift.id : null);
    setShiftRole(shift ? shift.roleName : "");
    setShiftCapacity(shift ? String(shift.capacity) : "1");
    // The mock records use Singapore local time with a +08:00 offset.
    // slice to exact index from 0 to 15
    // 'datetime-local' input type does not accept timezone offset 
    setShiftStart(shift ? shift.startAt.slice(0, 16) : "");
    setShiftEnd(shift ? shift.endAt.slice(0, 16) : "");
  }

  function closeShiftForm() {
    setAddingShiftEventId(null);
    setEditingShiftId(null);
  }
  
  // e represents event object contains form submission infor 
  function handleSaveShift(e) {
    e.preventDefault();
    const capacity = Number(shiftCapacity);

    if (shiftEnd <= shiftStart) {
      window.alert("The shift must end after it starts.");
      return;
    }
    // check if organiser is editing an existing shift 
    // prevent organiser from  reducing the volunteer capacity below the number of volunteers who have already been assigned to the shift.
    if (editingShiftId !== null && capacity < countFilledPlaces(editingShiftId)) {
      window.alert("Capacity must cover all assigned volunteers.");
      return;
    }

    const shiftDetails = {
      // prevent empty string with whitespace entered 
      roleName: shiftRole.trim(),
      // add back the offset so that it is consistent with structure of mock data 
      startAt: shiftStart + ":00+08:00",
      endAt: shiftEnd + ":00+08:00",
      capacity
    };
    if (editingShiftId === null) {
      const newShift = {
        id: crypto.randomUUID(),
        eventId: addingShiftEventId,
        // return updated shiftDetails 
        ...shiftDetails,
        replacementNeeded: false
      };
      // add the new shift to the new array 
      setShifts(previousShifts => [...previousShifts, newShift]);
    } else {
      // check if shift updated , if updated, use the updated shift and shiftDetails object, else use the original 
      setShifts(previousShifts => previousShifts.map(shift =>
        shift.id === editingShiftId ? { ...shift, ...shiftDetails } : shift
      ));
    }
    closeShiftForm();
  }
  
  function handleDeleteShift(shiftId) {
    // prevent organiser from deleting a shift that has volunteer applications
    // .some to check whether at least one item in array satisfies a condition
    if (applications.some(application => application.shiftId === shiftId)) {
      window.alert("This shift has volunteer applications. You can edit its details.");
      return;
    }
    // keep those shifts that do not match with shiftid
    setShifts(previousShifts => previousShifts.filter(shift => shift.id !== shiftId));
    if (editingShiftId === shiftId) closeShiftForm();
  }

  function handleSaveEvent(e) {
    e.preventDefault();

    const eventDetails = {
      title: eventName.trim(),
      description: eventDescription.trim(),
      location: eventLocation.trim(),
      startDate: eventStartDate,
      endDate: eventEndDate
    };

    if (editingEventId === null) {
      const newEvent = {
        id: crypto.randomUUID(),
        organiserId,
        ...eventDetails
      };

      setEvents(previousEvents => [...previousEvents, newEvent]);
    } else {
      // Check if any existing shifts for this event fall outside the new event dates
      const shiftOutsideDates = shifts.some(shift =>
        shift.eventId === editingEventId &&
        (shift.startAt.slice(0, 10) < eventStartDate ||
          shift.endAt.slice(0, 10) > eventEndDate)
      );

      if (shiftOutsideDates) {
        window.alert("Choose event dates that include its existing shifts.");
        return;
      }
      
      // check if event updated , if updated, use the updated event and evenDetails object, else use the original 
      setEvents(previousEvents =>
        previousEvents.map(event =>
          event.id === editingEventId
            ? { ...event, ...eventDetails }
            : event
        )
      );
    }

    setEventName("");
    setEventLocation("");
    setShowForm(false);
  }

  function handleDeleteEvent(eventId) {
    const eventShiftIds = shifts.filter(shift => shift.eventId === eventId).map(shift => shift.id);

    // check whether any of the shift.id includes in the application array
    if (applications.some(application => eventShiftIds.includes(application.shiftId))) {
      window.alert("This event has shifts with volunteer applications.");
      return;
    }

    // only keep those events that do not match the eventId and store at remainingEvents variable
    setEvents(previousEvents => {
      const remainingEvents = previousEvents.filter(
        event => event.id !== eventId
      );

      return remainingEvents;
    });

    // check if currently edit event same as the eventId, if yes, reset the form and close it
    if (eventId === editingEventId) {
      setEditingEventId(null);
      setEventName("");
      setEventLocation("");
      setShowForm(false);
    }
    setShifts(previousShifts =>
      previousShifts.filter(shift => shift.eventId !== eventId)
    );

    // check if currently adding shift form same as deleting eventid, if yes, reset the form and close it
    if (addingShiftEventId === eventId) {
      closeShiftForm();
    }
  }

  function handleEditEvent(eventToEdit) {
    setEditingEventId(eventToEdit.id);
    setEventName(eventToEdit.title);
    setEventLocation(eventToEdit.location);
    setEventDescription(eventToEdit.description);
    setEventStartDate(eventToEdit.startDate);
    setEventEndDate(eventToEdit.endDate);
    setShowForm(true);
  }

  return (
    <main className="organiser-home">
      <div className="organiser-heading">
        <div>
          <h1>My Events</h1>
          <p>Manage your events and volunteer shifts.</p>
        </div>
        <button type="button" className="oh-button oh-primary" aria-expanded={showForm} onClick={() => {
          setEditingEventId(null);
          setEventName("");
          setEventLocation("");
          setEventDescription("");
          setEventStartDate("");
          setEventEndDate("");
          setShowForm(!showForm);
        }}>
          {showForm ? "Cancel" : "+ Create Event"}
        </button>
      </div>

      {showForm && (
        <form className="oh-form" onSubmit={handleSaveEvent}>
          <h2>{editingEventId === null ? "Create event" : "Edit event"}</h2>
          <label>
            Event name
            <input
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
            />
          </label>

          <label>
            Location
            <input
              type="text"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
            />
          </label>
          <label className="oh-wide">
            Description
            <textarea
              required 
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
            />
          </label>

          <label>
            Start date
            <input
              type="date"
              required
              value={eventStartDate}
              onChange={(e) => setEventStartDate(e.target.value)}
            />
          </label>

          <label>
            End date
            <input
              type="date"
              required
              min={eventStartDate}
              value={eventEndDate}
              onChange={(e) => setEventEndDate(e.target.value)}
            />
          </label>
          <button
            type="submit"
            className="oh-button oh-primary"
            // '!' convert to boolean and reverse it, trim() remove whitespace from both ends of a string to prevent non-empty 
            disabled={!eventName.trim() || !eventLocation.trim()}
          >
            Save Event
          </button>
        </form>
      )}
      {myEvents.length === 0 && <p className="oh-empty">You have no events yet. Create your first event.</p>}
      {myEvents.map(event => {
        const eventShifts = shifts.filter(shift => shift.eventId === event.id);
        const needsVolunteers = eventShifts.some(shift => countFilledPlaces(shift.id) < shift.capacity);
        const eventDates = event.startDate === event.endDate
          ? eventDate(event.startDate)
          : eventDate(event.startDate) + " – " + eventDate(event.endDate);

        return (
          <article key={event.id} className="oh-event">
            <div className="oh-event-heading">
              <h2>{event.title}</h2>
              {eventShifts.length > 0 && (
                <span className={needsVolunteers ? "oh-badge oh-vacant" : "oh-badge oh-full"}>
                  {needsVolunteers ? "Volunteers needed" : "Fully staffed"}
                </span>
              )}
            </div>
            <p className="oh-meta"><span aria-hidden="true">⌖</span> {event.location}</p>
            <p className="oh-meta"><span aria-hidden="true">▦</span> {eventDates}</p>
            <p className="oh-description">{event.description}</p>
            <section className="oh-shifts">
              <h3>Volunteer shifts</h3>
              {eventShifts.length === 0 && <p className="oh-empty">No volunteer shifts yet.</p>}
              {eventShifts.map(shift => {
                const filled = countFilledPlaces(shift.id);
                const vacant = shift.capacity - filled;
                return (
                  <section key={shift.id} className="oh-shift">
                    <h4>{shift.roleName}</h4>
                    <p className="oh-meta"><span aria-hidden="true">◷</span> {shiftSchedule(shift)} SGT</p>
                    <div className="oh-staffing">
                      <span>{filled} of {shift.capacity} places filled</span>
                      <span className={vacant > 0 ? "oh-vacant" : "oh-full"}>
                        {vacant > 0 ? vacant + " vacant" : "Fully staffed"}
                      </span>
                    </div>
                    <progress value={filled} max={shift.capacity} aria-label={shift.roleName + " staffing"} />
                    <div className="oh-actions">
                      <button type="button" className="oh-button" onClick={() => openShiftForm(event.id, shift)}>
                        Edit shift
                      </button>
                      <button type="button" className="oh-button oh-danger" onClick={() => handleDeleteShift(shift.id)}>
                        Delete shift
                      </button>
                    </div>
                  </section>
                );
              })}
              {addingShiftEventId === event.id ? (
                <form className="oh-form oh-shift-form" onSubmit={handleSaveShift}>
                  <h4>{editingShiftId === null ? "Add a shift" : "Edit shift"}</h4>
                  <label>
                    Volunteer role
                    <input
                      type="text"
                      value={shiftRole}
                      onChange={(e) => setShiftRole(e.target.value)}
                    />
                  </label>
                  <label>
                    Volunteer places
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={shiftCapacity}
                      onChange={(e) => setShiftCapacity(e.target.value)}
                    />
                  </label>

                  <label>
                    Shift starts (Singapore time)
                    <input
                      type="datetime-local"
                      required
                      min={`${event.startDate}T00:00`}
                      max={`${event.endDate}T23:59`}
                      value={shiftStart}
                      onChange={(e) => setShiftStart(e.target.value)}
                    />
                  </label>

                  <label>
                    Shift ends (Singapore time)
                    <input
                      type="datetime-local"
                      required
                      min={shiftStart || `${event.startDate}T00:00`}
                      max={`${event.endDate}T23:59`}
                      value={shiftEnd}
                      onChange={(e) => setShiftEnd(e.target.value)}
                    />
                  </label>

                  <button type="submit" className="oh-button oh-primary" disabled={!shiftRole.trim()}>
                    {editingShiftId === null ? "Save shift" : "Update shift"}
                  </button>

                  <button type="button" className="oh-button" onClick={closeShiftForm}>
                    Cancel
                  </button>
                </form>
              ) : (
                <button type="button" className="oh-button oh-add-shift" onClick={() => openShiftForm(event.id)}>
                  + Add shift
                </button>
              )}
            </section>
            <footer className="oh-actions oh-event-actions">
              <button type="button" className="oh-button" onClick={() => handleEditEvent(event)}>
                Edit Event
              </button>
              <button type="button" className="oh-button oh-danger" onClick={() => handleDeleteEvent(event.id)}>
                Delete Event
              </button>
            </footer>
          </article>
        );
      })}
    </main>
  );
}

export default OrganiserHome;
