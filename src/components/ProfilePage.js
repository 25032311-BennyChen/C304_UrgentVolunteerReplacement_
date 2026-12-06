import { useState } from "react";

// Reusable feedback banner. feedback = { type: "success" | "error", message: string } or null.
function FeedbackMessage({ feedback, onDismiss }) {
  if (!feedback) return null;

  const isError = feedback.type === "error";

  return (
    <p className={isError ? "profile-feedback profile-feedback--error" : "profile-feedback"} role={isError ? "alert" : "status"}>
      <strong>{isError ? "Error: " : "Success: "}</strong>
      {feedback.message}{" "}
      {onDismiss && (
        <button type="button" className="oh-button" onClick={onDismiss}>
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

  const isOrganiser = user.role === "organiser";
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();

  return (
    <main className="profile-page">
      <div className="profile-heading">
        <h1>Profile</h1>
        <p>{isOrganiser
          ? "Manage your personal and organisation information."
          : "Manage your personal information and volunteer skills."}</p>
      </div>

      <section className="profile-summary" aria-label="Account summary">
        <div className="profile-cover" aria-hidden="true" />
        <div className="profile-identity">
          <span className="profile-avatar" aria-hidden="true">{initials}</span>
          <div>
            <h2>{user.name}</h2>
            {isOrganiser && user.organisation && <p>{user.organisation}</p>}
            <span className="profile-role">{isOrganiser ? "Organiser" : "Volunteer"}</span>
          </div>
        </div>
      </section>

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <section className="profile-form-section" aria-labelledby="profile-personal-title">
          <h2 id="profile-personal-title"><span aria-hidden="true">◎</span> Personal Information</h2>

          <div className="profile-field">
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              name="name"
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "profile-name-error" : undefined}
            />
            {errors.name && <span id="profile-name-error" className="profile-field-error">{errors.name}</span>}
          </div>

          <div className="profile-field">
            <label htmlFor="profile-email">Email address</label>
            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "profile-email-error" : undefined}
            />
            {errors.email && <span id="profile-email-error" className="profile-field-error">{errors.email}</span>}
          </div>
        </section>

        <section className="profile-form-section" aria-labelledby="profile-role-title">
          {isOrganiser ? (
            <>
              <h2 id="profile-role-title"><span aria-hidden="true">▥</span> Organisation Information</h2>
              <div className="profile-field">
                <label htmlFor="profile-organisation">Organisation name</label>
                <input
                  id="profile-organisation"
                  name="organisation"
                  type="text"
                  autoComplete="organization"
                  value={values.organisation}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.organisation)}
                  aria-describedby={errors.organisation ? "profile-organisation-hint profile-organisation-error" : "profile-organisation-hint"}
                />
                <p id="profile-organisation-hint">The organisation you represent when managing volunteer events.</p>
                {errors.organisation && <span id="profile-organisation-error" className="profile-field-error">{errors.organisation}</span>}
              </div>
            </>
          ) : (
            <>
              <h2 id="profile-role-title"><span aria-hidden="true">◇</span> Volunteer Skills</h2>
              <div className="profile-field">
                <label htmlFor="profile-skills">Skills (optional)</label>
                <input
                  id="profile-skills"
                  name="skills"
                  type="text"
                  value={values.skills}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.skills)}
                  aria-describedby={errors.skills ? "profile-skills-hint profile-skills-error" : "profile-skills-hint"}
                />
                <p id="profile-skills-hint">Separate skills with commas.</p>
                {errors.skills && <span id="profile-skills-error" className="profile-field-error">{errors.skills}</span>}
              </div>
            </>
          )}
        </section>

        <FeedbackMessage feedback={feedback} onDismiss={() => setFeedback(null)} />

        <div className="profile-actions">
          <button type="button" className="oh-button profile-reset" onClick={handleReset}>Reset</button>
          <button type="submit" className="oh-button oh-primary">Save changes</button>
        </div>
      </form>
    </main>
  );
}

export default ProfilePage;
