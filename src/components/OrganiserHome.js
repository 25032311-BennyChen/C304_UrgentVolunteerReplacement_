import { useState } from "react";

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
    <main>

      <h1>Organiser Home</h1>
      <button onClick={() => {
        setEditingEventId(null);
        setEventName("");
        setEventLocation("");
        setEventDescription("");
        setEventStartDate("");
        setEventEndDate("");
        setShowForm(!showForm);
      }}>
        {showForm ? "Cancel" : "Create Event"}
      </button>

      {showForm && (
        <form onSubmit={handleSaveEvent}>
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
          <label>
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
            // '!' convert to boolean and reverse it, trim() remove whitespace from both ends of a string to prevent non-empty 
            disabled={!eventName.trim() || !eventLocation.trim()}
          >
            Save Event
          </button>
        </form>
      )}
      {myEvents.length === 0 && <p>You have no events yet. Create your first event.</p>}
      {myEvents.map((event) => (
        <article key={event.id}>
          <h2>{event.title}</h2>
          <p>{event.location}</p>
          <p>{event.description}</p>
          <p>Event dates: {event.startDate} to {event.endDate}</p>
          {!shifts.some(shift => shift.eventId === event.id) && <p>No volunteer shifts yet.</p>}
          {shifts.filter(shift => shift.eventId === event.id).map(shift => {
            const filled = countFilledPlaces(shift.id);
            return (
              <section key={shift.id}>
                <h3>{shift.roleName}</h3>
                <p>{shift.startAt.slice(0, 16).replace("T", " ")} to {shift.endAt.slice(0, 16).replace("T", " ")} SGT</p>
                <p>{filled} of {shift.capacity} places filled · {shift.capacity - filled} vacant</p>
                <button type="button" onClick={() => openShiftForm(event.id, shift)}>
                  Edit shift
                </button>
                <button type="button" onClick={() => handleDeleteShift(shift.id)}>
                  Delete shift
                </button>
              </section>
            );
          })}
          {addingShiftEventId === event.id ? (
            <form onSubmit={handleSaveShift}>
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
              
              <button type="submit" disabled={!shiftRole.trim()}>
                {editingShiftId === null ? "Save shift" : "Update shift"}
              </button>

              <button type="button" onClick={closeShiftForm}>
                Cancel
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => openShiftForm(event.id)}>
              Add shift
            </button>
          )}
          <button type="button" onClick={() => handleEditEvent(event)}>
            Edit Event
          </button>
          <button type="button" onClick={() => handleDeleteEvent(event.id)}>
            Delete Event
          </button>
        </article>
      ))}
    </main>
  );
}

export default OrganiserHome;
