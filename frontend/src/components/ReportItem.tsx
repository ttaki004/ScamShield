import { useContext, useState } from "react";
import { Link } from "react-router";
import type { Report } from "../types";
import UserContext from "../contexts/UserContext";
import { markReceived } from "../utils/api";
import MessageBubble from "./MessageBubble";
import styles from "./ReportItem.module.css";

type ReportItemProps = {
  report: Report;
  onChange: (report: Report) => void;
  onDelete: (report: Report) => void;
};

export default function ReportItem({
  report,
  onChange,
  onDelete,
}: ReportItemProps) {
  const { username, isAdmin, endSession } = useContext(UserContext);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleReceived = async () => {
    setSubmitting(true);
    const result = await markReceived(report.id);
    setSubmitting(false);
    if (result.status === "error") {
      setError(result.message);
      if (result.code === 401) endSession();
      return;
    }
    setError("");
    onChange(result.data);
  };

  // What the person can do depends on who they are.
  const renderActions = () => {
    if (username === null) {
      return <Link to="/account">Received this too? Log in</Link>;
    }
    return (
      <>
        {report.isMine ? null : (
          <button
            type="button"
            className="button secondary"
            disabled={report.isReceived || submitting}
            onClick={handleReceived}
          >
            {report.isReceived ? "You received this too" : "I received this too"}
          </button>
        )}
        {report.isMine || isAdmin ? (
          <>
            <Link to={`/edit/${report.id}`} className="button secondary">
              Edit
            </Link>
            <button
              type="button"
              className="button danger"
              onClick={() => onDelete(report)}
            >
              Delete
            </button>
          </>
        ) : null}
      </>
    );
  };

  return (
    <article className={styles.item}>
      <h3>
        {report.scamTitle}
        {report.isExample ? (
          <span className="label">Example</span>
        ) : null}
        {username !== null && report.isMine ? (
          <span className="label">Your report</span>
        ) : null}
        {report.isEditedByAdmin ? (
          <span className="label">Edited by admin</span>
        ) : null}
      </h3>
      <p className={styles.details}>
        {report.channel}, received on{" "}
        <time dateTime={report.receivedOn}>{report.receivedOn}</time>
      </p>
      <MessageBubble>{report.message}</MessageBubble>
      {report.redFlags.length > 0 ? (
        <p>
          <strong>Red flags:</strong> {report.redFlags.join(", ")}
        </p>
      ) : null}
      <p>
        Received by {report.receivedCount}{" "}
        {report.receivedCount === 1 ? "person" : "people"}
      </p>

      {renderActions()}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
    </article>
  );
}
