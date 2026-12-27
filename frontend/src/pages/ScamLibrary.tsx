import { useState } from "react";
import type { Scam } from "../types";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import FilterButtons from "../components/FilterButtons";
import type { ChannelFilter } from "../components/FilterButtons";
import ScamCard from "../components/ScamCard";
import StatusMessage from "../components/StatusMessage";

export default function ScamLibrary() {
  usePageTitle("Common scams");
  const { data: scams, error } = useFetch<Scam[]>("/api/scams");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ChannelFilter>("All");

  if (!scams) return <StatusMessage error={error} />;

  const query = search.trim().toLowerCase();
  const visibleScams = scams.filter((scam) => {
    const text = `${scam.title} ${scam.summary} ${scam.howItWorks}`;
    return (
      (filter === "All" || scam.channel === filter) &&
      text.toLowerCase().indexOf(query) !== -1
    );
  });

  return (
    <>
      <h1>Common scams</h1>
      <p>Learn the trick once, and you will see it everywhere.</p>
      <label htmlFor="search">Search</label>
      <br />
      <input
        id="search"
        type="text"
        placeholder="parcel, bank..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <FilterButtons
        itemChannels={scams.map((scam) => scam.channel)}
        selected={filter}
        onSelect={setFilter}
      />
      {visibleScams.length === 0 ? (
        <p>Nothing found. Try another word.</p>
      ) : (
        visibleScams.map((scam) => <ScamCard key={scam.id} scam={scam} />)
      )}
    </>
  );
}
