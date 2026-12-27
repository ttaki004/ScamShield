import type { ReactNode } from "react";
import styles from "./MessageBubble.module.css";

type MessageBubbleProps = {
  sender?: string;
  children: ReactNode;
};

// Shows a text the way it looks on a phone. React escapes the text, so HTML
// or a script inside a reported message is displayed and never executed.
export default function MessageBubble({ sender, children }: MessageBubbleProps) {
  return (
    <blockquote className={styles.bubble}>
      {sender ? <p className={styles.sender}>{sender}</p> : null}
      <p className={styles.text}>{children}</p>
    </blockquote>
  );
}
