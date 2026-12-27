import { useEffect, useState } from "react";
import { request } from "../utils/api";

// Loads data when the component appears and again when the url changes.
export default function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const load = async () => {
      setData(null);
      setError("");
      const result = await request<T>(url);
      // Ignore an answer that arrives after the user has left the page.
      if (!isActive) return;
      if (result.status === "success") {
        setData(result.data);
      } else {
        setError(result.message);
      }
    };
    load();

    return () => {
      isActive = false;
    };
  }, [url]);

  return { data, setData, error };
}
