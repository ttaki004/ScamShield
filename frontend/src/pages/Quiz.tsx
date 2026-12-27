import { useState } from "react";
import { Link } from "react-router";
import type { Question } from "../types";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import MessageBubble from "../components/MessageBubble";
import StatusMessage from "../components/StatusMessage";
import styles from "./Quiz.module.css";

function getComment(score: number, total: number): string {
  if (score === total) {
    return "Perfect. Now teach someone in your family.";
  } else if (score >= total * 0.7) {
    return "Good work. You see most scams.";
  } else {
    return "These are hard. Read about common scams and try again.";
  }
}

export default function Quiz() {
  usePageTitle("Quiz");
  const { data: questions, error } = useFetch<Question[]>("/api/questions");
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null); // null: no answer yet

  if (!questions) return <StatusMessage error={error} />;

  const handleAnswer = (saysScam: boolean) => {
    setAnswer(saysScam);
    if (saysScam === questions[index].isScam) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    setAnswer(null);
    setIndex(index + 1);
  };

  const handleRestart = () => {
    setIndex(0);
    setScore(0);
    setAnswer(null);
  };

  if (index >= questions.length) {
    return (
      <>
        <h1>
          {score} of {questions.length} correct
        </h1>
        <p>{getComment(score, questions.length)}</p>
        <button type="button" className="button" onClick={handleRestart}>
          Try again
        </button>
        <Link to="/scams" className="button secondary">
          Common scams
        </Link>
      </>
    );
  }

  const question = questions[index];

  return (
    <>
      <h1>Scam or safe?</h1>
      <p>
        Message {index + 1} of {questions.length}. Correct so far: {score}
      </p>
      <MessageBubble sender={question.sender}>{question.message}</MessageBubble>
      {answer === null ? (
        <>
          <button
            type="button"
            className="button danger"
            onClick={() => handleAnswer(true)}
          >
            It is a scam
          </button>
          <button
            type="button"
            className="button secondary"
            onClick={() => handleAnswer(false)}
          >
            It is safe
          </button>
        </>
      ) : (
        <div role="alert">
          <h2 className={answer === question.isScam ? styles.right : styles.wrong}>
            {answer === question.isScam ? "Correct." : "Not this time."}{" "}
            {question.isScam ? "This is a scam." : "This one is safe."}
          </h2>
          <p>{question.explanation}</p>
          <button type="button" className="button" onClick={handleNext}>
            {index + 1 === questions.length ? "See my result" : "Next message"}
          </button>
        </div>
      )}
    </>
  );
}
