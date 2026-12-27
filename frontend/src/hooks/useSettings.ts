import { useEffect, useState } from "react";
import type { Theme } from "../types";
import useToggle from "./useToggle";

// Dark mode and larger text. The browser remembers both.
export default function useSettings() {
  const [theme, setTheme] = useState<Theme>(
    localStorage.getItem("theme") === "dark" ? "dark" : "light"
  );
  const [isLarge, toggleIsLarge] = useToggle(
    localStorage.getItem("textSize") === "large"
  );

  // The <html> element is outside React, so an Effect keeps it in sync.
  // index.css has other colors for html.dark and a bigger font for html.large.
  useEffect(() => {
    const textSize = isLarge ? "large" : "normal";
    document
      .querySelector("html")!
      .setAttribute("class", `${theme} ${textSize}`);
    localStorage.setItem("theme", theme);
    localStorage.setItem("textSize", textSize);
  }, [theme, isLarge]);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return { theme, toggleTheme, isLarge, toggleIsLarge };
}
