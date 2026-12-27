import type { Channel, RedFlag } from "../types";

// The backend checks reports and accounts against the same values
// (backend/src/constants.js), so change both files together.
export const CHANNELS: Channel[] = [
  "Email",
  "SMS",
  "Phone call",
  "Social media",
  "Website",
];

export const RED_FLAGS: RedFlag[] = [
  "Urgent deadline",
  "Threat",
  "Asks for private data",
  "Asks for payment",
  "Suspicious link",
  "Too good to be true",
  "Asks for secrecy",
  "New or unknown number",
];

export const MIN_MESSAGE_LENGTH = 10;
export const MAX_MESSAGE_LENGTH = 1000;

export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 20;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 100;
