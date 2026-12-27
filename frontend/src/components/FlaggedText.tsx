import type { MessagePart } from "../utils/checkMessage";

type FlaggedTextProps = {
  parts: MessagePart[];
};

// Puts a highlighter mark over the suspicious parts of a message.
export default function FlaggedText({ parts }: FlaggedTextProps) {
  return (
    <>
      {parts.map((part) =>
        part.isFlagged ? (
          <mark key={part.id}>{part.text}</mark>
        ) : (
          <span key={part.id}>{part.text}</span>
        )
      )}
    </>
  );
}
