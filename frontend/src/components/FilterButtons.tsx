import type { Channel } from "../types";
import { CHANNELS } from "../data/options";
import styles from "./FilterButtons.module.css";

export type ChannelFilter = Channel | "All";

type FilterButtonsProps = {
  itemChannels: Channel[]; // the channel of every item in the list
  selected: ChannelFilter;
  onSelect: (filter: ChannelFilter) => void;
};

export default function FilterButtons({
  itemChannels,
  selected,
  onSelect,
}: FilterButtonsProps) {
  const filters: ChannelFilter[] = ["All"];

  const countItems = (filter: ChannelFilter) =>
    filter === "All"
      ? itemChannels.length
      : itemChannels.filter((channel) => channel === filter).length;

  return (
    <div className={styles.filters}>
      {filters.concat(CHANNELS).map((filter) => (
        <button
          key={filter}
          type="button"
          className={filter === selected ? styles.active : styles.button}
          onClick={() => onSelect(filter)}
        >
          {filter} ({countItems(filter)})
        </button>
      ))}
    </div>
  );
}
