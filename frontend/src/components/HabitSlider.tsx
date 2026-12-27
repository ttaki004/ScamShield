import { useEffect, useState } from "react";
import useToggle from "../hooks/useToggle";
import styles from "./HabitSlider.module.css";

const SECONDS_PER_SLIDE = 7;

const habits = [
  "In a hurry? Wait ten minutes first.",
  "Type your bank's address yourself.",
  "Never share a code from an SMS.",
  "Hang up and call back yourself.",
  "Ask a friend before you send money.",
];

export default function HabitSlider() {
  const [index, setIndex] = useState(0);
  const [isPlaying, toggleIsPlaying] = useToggle(true);

  // Restarts the timer after every slide, so a click never causes a quick jump.
  useEffect(() => {
    if (!isPlaying) return;
    const timeoutId = setTimeout(() => {
      setIndex((prev) => (prev + 1) % habits.length);
    }, SECONDS_PER_SLIDE * 1000);
    return () => clearTimeout(timeoutId);
  }, [index, isPlaying]);

  const showPrevious = () =>
    setIndex((prev) => (prev === 0 ? habits.length - 1 : prev - 1));
  const showNext = () => setIndex((prev) => (prev + 1) % habits.length);

  return (
    <div className={styles.slider}>
      <p className={styles.habit}>{habits[index]}</p>
      <button type="button" onClick={showPrevious}>
        Previous
      </button>
      <button type="button" onClick={showNext}>
        Next
      </button>
      <button type="button" onClick={toggleIsPlaying}>
        {isPlaying ? "Pause" : "Play"}
      </button>
      <span className={styles.position}>
        {index + 1} of {habits.length}
      </span>
    </div>
  );
}
