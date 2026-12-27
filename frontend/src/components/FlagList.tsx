import type { Rule } from "../data/rules";

type FlagListProps = {
  rules: Rule[];
};

export default function FlagList({ rules }: FlagListProps) {
  return (
    <ul>
      {rules.map((rule) => (
        <li key={rule.flag}>
          <strong>{rule.flag}.</strong> {rule.why}
        </li>
      ))}
    </ul>
  );
}
