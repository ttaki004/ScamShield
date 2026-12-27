import { createContext } from "react";
import type { Theme } from "../types";

type SettingsContextValue = {
  theme: Theme;
  toggleTheme: () => void;
  isLarge: boolean; // larger text for people who need it
  toggleIsLarge: () => void;
};

const SettingsContext = createContext<SettingsContextValue>({
  theme: "light",
  toggleTheme: () => {},
  isLarge: false,
  toggleIsLarge: () => {},
});

export default SettingsContext;
