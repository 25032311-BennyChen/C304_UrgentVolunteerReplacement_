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

export default FeedbackMessage;
