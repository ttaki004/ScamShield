import { useContext } from "react";
import { Link } from "react-router";
import SettingsContext from "../contexts/SettingsContext";
import styles from "./Footer.module.css";

export default function Footer() {
  const { isLarge, toggleIsLarge } = useContext(SettingsContext);

  return (
    <footer className={styles.footer}>
      <div className="container">
        <p>
          Did you already pay? <Link to="/help">Get help now</Link>
        </p>
        <p className={styles.small}>
          Student project. We cannot promise that a message is safe.
        </p>
        <button type="button" onClick={toggleIsLarge}>
          {isLarge ? "Normal text" : "Larger text"}
        </button>
      </div>
    </footer>
  );
}
