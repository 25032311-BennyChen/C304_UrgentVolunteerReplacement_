import { useState } from "react";

// Reusable feedback banner. feedback = { type: "success" | "error", message: string } or null.
function FeedbackMessage({ feedback, onDismiss }) {
  if (!feedback) return null;

  const isError = feedback.type === "error";

  return (
    <p role={isError ? "alert" : "status"}>
      <strong>{isError ? "Error: " : "Success: "}</strong>
      {feedback.message}{" "}
      {onDismiss && (
        <button type="button" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </p>
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SKILLS = 10;

function parseSkills(text) {
  const seen = [];
  text
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .forEach((s) => {
      if (!seen.some((x) => x.toLowerCase() === s.toLowerCase())) seen.push(s);
    });
  return seen;
}

function validate(values, role) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
  if (values.name.trim().length > 60) errors.name = "Name must be 60 characters or fewer.";
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (role === "organiser" && values.organisation.trim().length === 0) {
    errors.organisation = "Organisation is required for organisers.";
  }
  if (role === "volunteer" && parseSkills(values.skills).length > MAX_SKILLS) {
    errors.skills = `List at most ${MAX_SKILLS} skills.`;
  }
  return errors;
}

// Shared Profile page for both roles (organiser sees organisation, volunteer sees skills).
// Props:
//   user   - the current user object
//   onSave - function(userId, { name, email, organisation, skills[] }) => { ok, message }
function ProfilePage({ user, onSave }) {
  const [values, setValues] = useState({
    name: user.name,
    email: user.email,
    organisation: user.organisation || "",
    skills: (user.skills || []).join(", "),
  });
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined })); // clear that field's error
    setFeedback(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const foundErrors = validate(values, user.role);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) {
      setFeedback({ type: "error", message: "Please fix the highlighted fields." });
      return;
    }
    const result = onSave(user.id, {
      name: values.name.trim(),
      email: values.email.trim(),
      organisation: values.organisation.trim(),
      skills: user.role === "volunteer" ? parseSkills(values.skills) : [],
    });
    setFeedback({ type: result.ok ? "success" : "error", message: result.message });
  }

  function handleReset() {
    setValues({
      name: user.name,
      email: user.email,
      organisation: user.organisation || "",
      skills: (user.skills || []).join(", "),
    });
    setErrors({});
    setFeedback(null);
  }

  return (
    <section>
      <h1>Profile</h1>
      <p>Role: {user.role === "organiser" ? "Organiser" : "Volunteer"}</p>

      <FeedbackMessage feedback={feedback} onDismiss={() => setFeedback(null)} />

      <form onSubmit={handleSubmit} noValidate>
        <p>
          <label htmlFor="profile-name">Name</label>
          <br />
          <input id="profile-name" name="name" type="text" value={values.name} onChange={handleChange} />
          {errors.name && <span role="alert"> Error: {errors.name}</span>}
        </p>

        <p>
          <label htmlFor="profile-email">Email</label>
          <br />
          <input id="profile-email" name="email" type="email" value={values.email} onChange={handleChange} />
          {errors.email && <span role="alert"> Error: {errors.email}</span>}
        </p>

        {user.role === "organiser" && (
          <p>
            <label htmlFor="profile-organisation">Organisation</label>
            <br />
            <input
              id="profile-organisation"
              name="organisation"
              type="text"
              value={values.organisation}
              onChange={handleChange}
            />
            {errors.organisation && <span role="alert"> Error: {errors.organisation}</span>}
          </p>
        )}

        {user.role === "volunteer" && (
          <p>
            <label htmlFor="profile-skills">Skills (optional, separated by commas)</label>
            <br />
            <input id="profile-skills" name="skills" type="text" value={values.skills} onChange={handleChange} />
            {errors.skills && <span role="alert"> Error: {errors.skills}</span>}
          </p>
        )}

        <button type="submit">Save changes</button>{" "}
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </form>
    </section>
  );
}

export default ProfilePage;
