import { useEffect } from "react";

// The browser tab is outside React, so an Effect keeps its title in sync.
export default function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | ScamShield`;
  }, [title]);
}
