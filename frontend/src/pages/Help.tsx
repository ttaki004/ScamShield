import { useState } from "react";
import usePageTitle from "../hooks/usePageTitle";
import Accordion from "../components/Accordion";
import styles from "./Help.module.css";

const tasks = [
  { id: "passwords", text: "My email has its own password" },
  { id: "two-step", text: "Two-step login is on" },
  { id: "updates", text: "My phone installs updates" },
  { id: "bank-number", text: "I saved my bank's real number" },
  { id: "code-word", text: "My family has a secret code word" },
  { id: "profile", text: "My phone number is not public" },
];

function getSavedTasks(): string[] {
  return tasks
    .filter((task) => localStorage.getItem(`task-${task.id}`) === "yes")
    .map((task) => task.id);
}

export default function Help() {
  usePageTitle("Help");
  const [doneIds, setDoneIds] = useState<string[]>(getSavedTasks);

  const handleChange = (id: string, isDone: boolean) => {
    localStorage.setItem(`task-${id}`, isDone ? "yes" : "no");
    setDoneIds(
      isDone ? doneIds.concat(id) : doneIds.filter((doneId) => doneId !== id)
    );
  };

  return (
    <>
      <h1>Help</h1>

      <section className={styles.emergency}>
        <h2>Did you already pay or share a code?</h2>
        <ol>
          <li>Call your bank.</li>
          <li>Change your password.</li>
          <li>Save the messages.</li>
          <li>Go to the police.</li>
          <li>Tell someone you trust.</li>
        </ol>
        <p>It is the scammer's fault, not yours.</p>
      </section>

      <section>
        <h2>Your safety list</h2>
        <p>
          {doneIds.length} of {tasks.length} done
</p>
        {tasks.map((task) => (
          <label key={task.id} className={styles.task}>
            <input
              type="checkbox"
              checked={doneIds.indexOf(task.id) !== -1}
              onChange={(e) => handleChange(task.id, e.target.checked)}
            />{" "}
            {task.text}
          </label>
        ))}
      </section>

      <section>
        <h2>Common questions</h2>
        <Accordion title="How do I read a web address?">
          <p>
            Read the part before the first single slash, from the right. In{" "}
            <code>http://mybank.login-help.example/pay</code> the owner is{" "}
            <code>login-help.example</code>, not your bank.
          </p>
        </Accordion>
        <Accordion title="Does the lock symbol mean a site is safe?">
          <p>No. Scammers can have the lock too. Check the address.</p>
        </Accordion>
        <Accordion title="What makes a good password?">
          <p>Four unrelated words. Use a different password for each account.</p>
        </Accordion>
      </section>
    </>
  );
}
