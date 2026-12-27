import { RULES } from "../data/rules";
import type { Rule } from "../data/rules";

export type RiskLevel = "none" | "caution" | "high";

export type MessagePart = { id: number; text: string; isFlagged: boolean };

export type CheckResult = {
  level: RiskLevel;
  foundRules: Rule[];
  parts: MessagePart[]; // the message cut into flagged and normal text
};

const HIGH_RISK_POINTS = 3;

function getLevel(points: number): RiskLevel {
  if (points >= HIGH_RISK_POINTS) {
    return "high";
  }
  return points > 0 ? "caution" : "none";
}

// Joins neighbouring characters that have the same mark into one part.
function splitMessage(message: string, marks: boolean[]): MessagePart[] {
  const parts: MessagePart[] = [];
  for (let i = 0; i < message.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.isFlagged === marks[i]) {
      last.text += message.charAt(i);
    } else {
      parts.push({ id: i, text: message.charAt(i), isFlagged: marks[i] });
    }
  }
  return parts;
}

// Compares the message with every phrase of every rule. It runs in the
// browser, so the message is never sent anywhere.
export function checkMessage(message: string): CheckResult {
  // Phones often type a curly apostrophe, but the phrases use a straight one.
  const text = message.toLowerCase().replace(/’/g, "'");
  const marks: boolean[] = [];
  for (let i = 0; i < message.length; i++) {
    marks.push(false);
  }
  const foundRules: Rule[] = [];
  let points = 0;

  RULES.forEach((rule) => {
    let isFound = false;
    rule.phrases.forEach((phrase) => {
      let start = text.indexOf(phrase);
      while (start !== -1) {
        isFound = true;
        for (let i = start; i < start + phrase.length; i++) {
          marks[i] = true;
        }
        start = text.indexOf(phrase, start + phrase.length);
      }
    });
    if (isFound) {
      foundRules.push(rule);
      points += rule.points;
    }
  });

  return {
    level: getLevel(points),
    foundRules,
    parts: splitMessage(message, marks),
  };
}
