import { useState } from "react";
import type { ReactNode } from "react";
import styles from "./Tabs.module.css";

export type Tab = {
  label: string;
  content: ReactNode;
};

type TabsProps = {
  tabs: Tab[];
};

// Shows one panel at a time.
export default function Tabs({ tabs }: TabsProps) {
  const [activeLabel, setActiveLabel] = useState(tabs[0].label);
  const activeTab = tabs.filter((tab) => tab.label === activeLabel)[0];

  return (
    <div>
      <div className={styles.tabList}>
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            className={tab.label === activeLabel ? styles.active : styles.tab}
            onClick={() => setActiveLabel(tab.label)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styles.panel}>{activeTab.content}</div>
    </div>
  );
}
