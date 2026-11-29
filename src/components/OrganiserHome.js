import { useState } from "react";

function OrganiserHome() {
  const [showForm, setShowForm] = useState(false);
  const [eventName, setEventName] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [editingEventId, setEditingEventId] = useState(null);
  const [events, setEvents] = useState([
    {
      id: 1,
      title: "Community Food Packing",
      location: "Community Hall"
    },
    {
      id: 2,
      title: "Campus Open House",
      location: "Visitor Centre"
    }
  ]);

  function handleSaveEvent(e) {
    e.preventDefault();

    const title = eventName.trim();
    const location = eventLocation.trim();

    if (editingEventId === null) {
      const newEvent = { id: crypto.randomUUID(), title, location };
      setEvents(previousEvents => [...previousEvents, newEvent]);
    } else {
      setEvents(previousEvents => {
        const updatedEvents = previousEvents.map(event => {
          if (event.id === editingEventId) {
            return { ...event, title, location };
          }
          return event;
        });

        return updatedEvents;
      });
    }

    setEventName("");
    setEventLocation("");
    setShowForm(false);
  }

  function handleDeleteEvent(eventId) {
    setEvents(previousEvents => {
      const remainingEvents = previousEvents.filter(
        event => event.id !== eventId
      );

      return remainingEvents;
    })
    if (eventId === editingEventId) {
      setEditingEventId(null);
      setEventName("");
      setEventLocation("");
      setShowForm(false);
    };
  }

  function handleEditEvent(eventToEdit) {
    setEditingEventId(eventToEdit.id);
    setEventName(eventToEdit.title);
    setEventLocation(eventToEdit.location);
    setShowForm(true);
  }

  return (
    <main>
      <h1>Organiser Home</h1>
      <button onClick={() => {
        setEditingEventId(null);
        setEventName("");
        setEventLocation("");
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
          <button
            type="submit"
            disabled={!eventName.trim() || !eventLocation.trim()}
          >
            Save Event
          </button>
        </form>
      )}

      {events.map((event) => (
        <article key={event.id}>
          <h2>{event.title}</h2>
          <p>{event.location}</p>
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