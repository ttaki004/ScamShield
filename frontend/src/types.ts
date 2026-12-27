export type Theme = "light" | "dark";

export type Channel =
  | "Email"
  | "SMS"
  | "Phone call"
  | "Social media"
  | "Website";

export type RedFlag =
  | "Urgent deadline"
  | "Threat"
  | "Asks for private data"
  | "Asks for payment"
  | "Suspicious link"
  | "Too good to be true"
  | "Asks for secrecy"
  | "New or unknown number";

export type Scam = {
  id: number;
  title: string;
  channel: Channel;
  summary: string;
  howItWorks: string;
  example: string;
};

export type ScamWithTips = Scam & {
  warningSigns: string[];
  protectionSteps: string[];
};

export type Question = {
  id: number;
  sender: string;
  message: string;
  isScam: boolean;
  explanation: string;
};

export type Report = {
  id: number;
  scamId: number | null; // null means "Not sure"
  scamTitle: string;
  channel: Channel;
  message: string;
  receivedOn: string;
  redFlags: RedFlag[];
  receivedCount: number;
  isExample: boolean;
  isEditedByAdmin: boolean;
  isMine: boolean; // sent by the logged-in user
  isReceived: boolean; // the logged-in user received it too
};

// The fields a person fills in. The server adds the rest.
export type ReportInput = Pick<
  Report,
  "scamId" | "channel" | "message" | "receivedOn" | "redFlags"
>;

export type User = { username: string; isAdmin: boolean };

// The answer to a login. The token proves who sends the next requests.
export type Session = User & { token: string };

// A user as the admin page shows them
export type ManagedUser = User & { id: number; isBlocked: boolean };

// An empty password keeps the old one.
export type UserUpdate = {
  username: string;
  isBlocked: boolean;
  password: string;
};

export type Notification = {
  id: number;
  text: string;
  isRead: boolean;
};

// Every API call ends in one of these two ways.
export type Result<T> =
  | { status: "success"; data: T }
  | { status: "error"; code: number; message: string }; // code: HTTP status
