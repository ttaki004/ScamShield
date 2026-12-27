import { Link } from "react-router";
import type { Report } from "../types";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import useToggle from "../hooks/useToggle";
import { checkMessage } from "../utils/checkMessage";
import FlaggedText from "../components/FlaggedText";
import FlagList from "../components/FlagList";
import HabitSlider from "../components/HabitSlider";
import MessageBubble from "../components/MessageBubble";
import ReportTable from "../components/ReportTable";
import StatusMessage from "../components/StatusMessage";
import styles from "./Home.module.css";

const exampleMessage =
  "Your parcel is on hold. Pay the fee of 1.99 within 24 hours or it will be returned to the sender: http://parcel-fee.example";

const example = checkMessage(exampleMessage);

export default function Home() {
  usePageTitle("Recognize, check and report online scams");
  const [isRevealed, toggleIsRevealed] = useToggle(false);
  const { data: reports, error } = useFetch<Report[]>("/api/reports");

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.intro}>
          <h1>Would you pay this?</h1>
          <p>Scammers want you to hurry. We help you slow down.</p>
          <Link to="/check" className="button">
            Check a message
          </Link>
          <Link to="/report" className="button secondary">
            Report a scam
          </Link>
        </div>
        <div className={styles.demo}>
          <MessageBubble sender="Unknown number">
            {isRevealed ? <FlaggedText parts={example.parts} /> : exampleMessage}
          </MessageBubble>
          <button
            type="button"
            className={styles.reveal}
            onClick={toggleIsRevealed}
          >
            {isRevealed ? "Hide the red flags" : "Show the red flags"}
          </button>
          {isRevealed ? <FlagList rules={example.foundRules} /> : null}
        </div>
      </section>

      <section>
        <h2>Safety tip</h2>
        <HabitSlider />
      </section>

      <section>
        <h2>Reported scams</h2>
        {reports ? (
          <ReportTable reports={reports} />
        ) : (
          <StatusMessage error={error} />
        )}
        <p>
          <Link to="/reports">Read all reports</Link>
        </p>
      </section>
    </>
  );
}
