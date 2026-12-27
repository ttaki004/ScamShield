import { Link } from "react-router";
import type { Scam } from "../types";
import styles from "./ScamCard.module.css";

type ScamCardProps = {
  scam: Scam;
};

export default function ScamCard({ scam }: ScamCardProps) {
  return (
    <article className={styles.card}>
      <h2>
        <Link to={`/scams/${scam.id}`}>{scam.title}</Link>
      </h2>
      <p>{scam.summary}</p>
      <p className={styles.channel}>{scam.channel}</p>
    </article>
  );
}
