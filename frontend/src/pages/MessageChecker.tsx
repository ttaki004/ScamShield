import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import usePageTitle from "../hooks/usePageTitle";
import { MAX_MESSAGE_LENGTH } from "../data/options";
import { checkMessage } from "../utils/checkMessage";
import type { CheckResult, RiskLevel } from "../utils/checkMessage";
import FlaggedText from "../components/FlaggedText";
import FlagList from "../components/FlagList";
import MessageBubble from "../components/MessageBubble";
import styles from "./MessageChecker.module.css";

const exampleMessage =
  "Hi mum, my phone broke, this is my new number. I need to pay a bill today, can you send money? Don't tell dad.";

type Advice = { title: string; text: string };

function getAdvice(level: RiskLevel): Advice {
  switch (level) {
    case "high":
      return {
        title: "This looks like a scam",
        text: "Do not answer, pay or open links.",
      };
    case "caution":
      return {
        title: "Be careful with this message",
        text: "Call the sender on a number you already have.",
      };
    default:
      return {
        title: "No known red flags found",
        text: "It can still be a scam. If something feels wrong, ask someone you trust.",
      };
  }
}

export default function MessageChecker() {
  usePageTitle("Check a message");
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");

  const advice = result ? getAdvice(result.level) : null;

  // The result belongs to the old text, so hide it when the text changes.
  const updateMessage = (text: string) => {
    setMessage(text);
    setResult(null);
    setError("");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Paste a message first.");
      return;
    }
    setResult(checkMessage(message));
  };

  // The report form reads this draft. It lasts until the tab is closed.
  const handleReport = () => {
    sessionStorage.setItem("draftMessage", message);
    navigate("/report");
  };

  return (
    <>
      <h1>Check a message</h1>
      <p>
        Not sure about a message? Paste it here. Nobody else sees it.
      </p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="message">Message (in English)</label>
        <textarea
          id="message"
          className={styles.input}
          rows={6}
          maxLength={MAX_MESSAGE_LENGTH}
          value={message}
          onChange={(e) => updateMessage(e.target.value)}
        />
        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="button">
          Check message
        </button>
        <button
          type="button"
          className="button secondary"
          onClick={() => updateMessage(exampleMessage)}
        >
          Use an example
        </button>
      </form>

      {result && advice ? (
        <section className={styles[result.level]} role="alert">
          <h2>{advice.title}</h2>
          <p>{advice.text}</p>
          <MessageBubble>
            <FlaggedText parts={result.parts} />
          </MessageBubble>
          <FlagList rules={result.foundRules} />
          <button
            type="button"
            className="button secondary"
            onClick={handleReport}
          >
            Report this message
          </button>
        </section>
      ) : null}
    </>
  );
}
