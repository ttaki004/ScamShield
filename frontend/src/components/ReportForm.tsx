import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Channel, RedFlag, ReportInput, Scam } from "../types";
import {
  CHANNELS,
  MAX_MESSAGE_LENGTH,
  MIN_MESSAGE_LENGTH,
  RED_FLAGS,
} from "../data/options";
import { getToday } from "../utils/date";
import styles from "./Form.module.css";

type FormErrors = {
  message?: string;
  receivedOn?: string;
  isPrivate?: string;
};

type ReportFormProps = {
  scams: Scam[];
  initialValues: ReportInput;
  buttonLabel: string;
  // Saves the report. Returns an error message, or "" when it worked.
  onSave: (input: ReportInput) => Promise<string>;
};

// Used for a new report and for editing one.
export default function ReportForm({
  scams,
  initialValues,
  buttonLabel,
  onSave,
}: ReportFormProps) {
  const [scamId, setScamId] = useState(initialValues.scamId);
  const [channel, setChannel] = useState<Channel>(initialValues.channel);
  const [message, setMessage] = useState(initialValues.message);
  const [receivedOn, setReceivedOn] = useState(initialValues.receivedOn);
  const [redFlags, setRedFlags] = useState<RedFlag[]>(initialValues.redFlags);
  const [isPrivate, setIsPrivate] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saveError, setSaveError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFlagsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    setRedFlags(RED_FLAGS.filter((flag) => values.indexOf(flag) !== -1));
  };

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    if (message.trim().length < MIN_MESSAGE_LENGTH) {
      newErrors.message = `Write at least ${MIN_MESSAGE_LENGTH} characters of the message.`;
    }
    if (receivedOn === "") {
      newErrors.receivedOn = "Choose the day you received the message.";
    } else if (receivedOn > getToday()) {
      newErrors.receivedOn = "Choose today or an earlier day.";
    }
    if (!isPrivate) {
      newErrors.isPrivate =
        "Remove personal data, then tick this box.";
    }
    return newErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (newErrors.message || newErrors.receivedOn || newErrors.isPrivate) {
      return;
    }

    setSubmitting(true);
    // On success the page moves on. On failure the form keeps its values.
    const error = await onSave({
      scamId,
      channel,
      message: message.trim(),
      receivedOn,
      redFlags,
    });
    setSaveError(error);
    setSubmitting(false);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label htmlFor="message">What did the message say?</label>
      <p className={styles.hint}>
        Leave out names and numbers.
      </p>
      <textarea
        id="message"
        rows={6}
        maxLength={MAX_MESSAGE_LENGTH}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <p className={styles.hint}>
        {message.length} of {MAX_MESSAGE_LENGTH} characters
      </p>
      {errors.message ? <p className="error">{errors.message}</p> : null}

      <fieldset>
        <legend>How did it reach you?</legend>
        {CHANNELS.map((item) => (
          <label key={item} className={styles.choice}>
            <input
              type="radio"
              name="channel"
              value={item}
              checked={channel === item}
              onChange={() => setChannel(item)}
            />{" "}
            {item}
          </label>
        ))}
      </fieldset>

      <label htmlFor="receivedOn">When did you receive it?</label>
      <input
        id="receivedOn"
        type="date"
        max={getToday()}
        value={receivedOn}
        onChange={(e) => setReceivedOn(e.target.value)}
      />
      {errors.receivedOn ? <p className="error">{errors.receivedOn}</p> : null}

      <label htmlFor="scamId">Which scam is it?</label>
      <select
        id="scamId"
        value={scamId ?? ""}
        onChange={(e) =>
          setScamId(e.target.value === "" ? null : Number(e.target.value))
        }
      >
        <option value="">Not sure</option>
        {scams.map((scam) => (
          <option key={scam.id} value={scam.id}>
            {scam.title}
          </option>
        ))}
      </select>

      <label htmlFor="redFlags">Which red flags did you notice?</label>
      <p className={styles.hint}>
        Hold Ctrl (Windows) or Cmd (Mac) to choose more than one.
      </p>
      <select
        id="redFlags"
        multiple
        size={RED_FLAGS.length}
        value={redFlags}
        onChange={handleFlagsChange}
      >
        {RED_FLAGS.map((flag) => (
          <option key={flag} value={flag}>
            {flag}
          </option>
        ))}
      </select>

      <label className={styles.choice}>
        <input
          type="checkbox"
          checked={isPrivate}
          onChange={(e) => setIsPrivate(e.target.checked)}
        />{" "}
        There is no personal data in the text
      </label>
      {errors.isPrivate ? <p className="error">{errors.isPrivate}</p> : null}

      {saveError ? (
        <p className="error" role="alert">
          {saveError}
        </p>
      ) : null}
      <p>
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Saving..." : buttonLabel}
        </button>
      </p>
    </form>
  );
}
