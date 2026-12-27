import { Link, useParams } from "react-router";
import type { ScamWithTips } from "../types";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import MessageBubble from "../components/MessageBubble";
import StatusMessage from "../components/StatusMessage";
import Tabs from "../components/Tabs";

type TipListProps = {
  tips: string[];
};

function TipList({ tips }: TipListProps) {
  return (
    <ul>
      {tips.map((tip) => (
        <li key={tip}>{tip}</li>
      ))}
    </ul>
  );
}

export default function ScamDetails() {
  const { id } = useParams();
  const { data: scam, error } = useFetch<ScamWithTips>(`/api/scams/${id}`);
  usePageTitle(scam?.title ?? "Common scams");

  return (
    <>
      <p>
        <Link to="/scams">Back to all scams</Link>
      </p>
      {scam ? (
        <>
          <h1>{scam.title}</h1>
          <p>{scam.summary}</p>
          <MessageBubble sender={`Example, ${scam.channel}`}>
            {scam.example}
          </MessageBubble>
          <Tabs
            tabs={[
              { label: "How it works", content: <p>{scam.howItWorks}</p> },
              {
                label: "Warning signs",
                content: <TipList tips={scam.warningSigns} />,
              },
              {
                label: "What to do",
                content: <TipList tips={scam.protectionSteps} />,
              },
            ]}
          />
          <Link to="/report" className="button">
            Report a scam
          </Link>
        </>
      ) : (
        <StatusMessage error={error} />
      )}
    </>
  );
}
