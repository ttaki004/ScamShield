// Allowed values for reports and accounts. The frontend has the same lists in
// frontend/src/data/options.ts, so change both files together.
const CHANNELS = ["Email", "SMS", "Phone call", "Social media", "Website"];

const RED_FLAGS = [
  "Urgent deadline",
  "Threat",
  "Asks for private data",
  "Asks for payment",
  "Suspicious link",
  "Too good to be true",
  "Asks for secrecy",
  "New or unknown number",
];

const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 1000;

const MIN_USERNAME_LENGTH = 3;
const MAX_USERNAME_LENGTH = 20;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 100;

module.exports = {
  CHANNELS,
  RED_FLAGS,
  MIN_MESSAGE_LENGTH,
  MAX_MESSAGE_LENGTH,
  MIN_USERNAME_LENGTH,
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
};
