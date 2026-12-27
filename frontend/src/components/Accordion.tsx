import type { ReactNode } from "react";
import useToggle from "../hooks/useToggle";
import styles from "./Accordion.module.css";

type AccordionProps = {
  title: string;
  children: ReactNode;
};

export default function Accordion({ title, children }: AccordionProps) {
  const [isOpen, toggleIsOpen] = useToggle(false);

  return (
    <div className={styles.item}>
      <h3>
        <button type="button" className={styles.control} onClick={toggleIsOpen}>
          {isOpen ? "−" : "+"} {title}
        </button>
      </h3>
      {isOpen ? <div className={styles.panel}>{children}</div> : null}
    </div>
  );
}
