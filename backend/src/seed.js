// Starting content for an empty database. All messages, names and links are
// invented. Links end in .example, an ending that can never be a real website.

const scams = [
  {
    title: "Phishing email",
    channel: "Email",
    summary: "An email that copies a company you trust to steal your password.",
    howItWorks:
      "The link opens a copy of a real login page. The password you type goes to the scammer.",
    example:
      "Dear customer, we noticed unusual activity. Your account will be suspended. Verify your account within 24 hours: http://account-check.example",
    warningSigns: [
      "It opens with a general greeting such as \"Dear customer\"",
      "The sender's address does not match the company's real domain",
      "It pushes you to act within hours",
    ],
    protectionSteps: [
      "Do not use the link. Type the company's address yourself",
      "Read the sender's full email address, not only the name",
      "Use a different password for every account",
    ],
  },
  {
    title: "Fake delivery message",
    channel: "SMS",
    summary: "A text about a parcel that asks for a small fee.",
    howItWorks:
      "The fee is small on purpose. The real goal is your card number.",
    example:
      "Your parcel is on hold. Pay the fee of 1.99 within 24 hours or it will be returned: http://parcel-fee.example",
    warningSigns: [
      "You are not waiting for a parcel, or the message names no shop",
      "It asks for a small payment by card",
      "The link is not the delivery company's website",
    ],
    protectionSteps: [
      "Check your order in the shop where you bought the item",
      "Type the tracking number on the delivery company's own website",
      "Never enter card details from a link in a text message",
    ],
  },
  {
    title: "Fake bank call",
    channel: "Phone call",
    summary: "A caller pretends to be your bank and asks for your codes.",
    howItWorks:
      "The caller says your money is in danger. Then they ask for a code, or tell you to move money to a \"safe account\".",
    example:
      "This is the security team of your bank. There is a payment on your account that we must stop. Tell me the code we just sent you.",
    warningSigns: [
      "The caller asks for a code, PIN or full card number",
      "You are told to move your money to a safe account",
      "The caller does not want you to hang up",
    ],
    protectionSteps: [
      "Hang up. A real bank will not mind",
      "Call the number printed on the back of your card",
      "Never read a code aloud to anyone who calls you",
    ],
  },
  {
    title: "Family emergency message",
    channel: "SMS",
    summary: "Someone writes as your child or relative from a new number.",
    howItWorks:
      "The scammer says the old phone is broken, so you do not call it. Then comes an urgent bill.",
    example:
      "Hi mum, my phone broke, this is my new number. I need to pay a bill today, can you send money? Don't tell dad.",
    warningSigns: [
      "A relative writes from a new number",
      "They cannot talk on the phone right now",
      "They need money the same day",
    ],
    protectionSteps: [
      "Call the old number first",
      "Ask a question that only your relative can answer",
      "Agree on a family code word before you ever need it",
    ],
  },
  {
    title: "Marketplace scam",
    channel: "Website",
    summary: "A fake buyer or seller on a site for second-hand goods.",
    howItWorks:
      "A fake seller never sends the item. A fake buyer sends a link that asks for your card details.",
    example:
      "I already paid for the item with delivery. Enter your card number here to receive the money: http://get-payment.example",
    warningSigns: [
      "The price is far below normal",
      "They want to leave the site's own chat",
      "You must enter card details to receive money",
    ],
    protectionSteps: [
      "Stay inside the site's chat and payment system",
      "Meet in a public place and check the item first",
      "Remember that nobody needs your card's security code to pay you",
    ],
  },
  {
    title: "Romance scam",
    channel: "Social media",
    summary: "An online partner who builds trust and then needs money.",
    howItWorks:
      "The scammer writes for weeks to win your trust. Then a crisis comes and they need money.",
    example:
      "I finally have a ticket to visit you, but customs is holding my bag. Please send money, I will pay you back when I land.",
    warningSigns: [
      "They speak of love very early",
      "They avoid video calls and meetings",
      "Every plan to meet fails at the last moment",
    ],
    protectionSteps: [
      "Never send money to someone you have not met",
      "Search the web for their photos",
      "Tell a friend about the relationship and listen to them",
    ],
  },
  {
    title: "Tech support scam",
    channel: "Phone call",
    summary: "A fake technician who wants control of your computer.",
    howItWorks:
      "The caller says your computer has a virus. They ask you to install a program that gives them control.",
    example:
      "Your computer is sending us virus alerts. Install this program so I can fix it for you, and stay on the line.",
    warningSigns: [
      "They called you. You did not ask for help",
      "A pop-up shows a phone number to call",
      "They want to connect to your computer",
    ],
    protectionSteps: [
      "Hang up or close the browser",
      "Never install a program because a caller tells you to",
      "If you let someone in, disconnect from the internet",
    ],
  },
  {
    title: "Investment scam",
    channel: "Social media",
    summary: "A promise of high profit with no risk.",
    howItWorks:
      "The site shows a profit that is invented. To get your money back, you must first pay a fee.",
    example:
      "Guaranteed profit of 30% every month with crypto. Only 5 places left. Start today: http://easy-profit.example",
    warningSigns: [
      "Guaranteed profit and no risk",
      "A famous person seems to recommend it",
      "Pressure to invest more, quickly",
    ],
    protectionSteps: [
      "Remember that every real investment can lose money",
      "Check that the company has a licence in your country",
      "Do not trust a profit you cannot withdraw",
    ],
  },
  {
    title: "Fake job offer",
    channel: "Email",
    summary: "Easy work and good pay, after you pay or share documents.",
    howItWorks:
      "You get the job without an interview. Then you must pay, send your ID or move money for them.",
    example:
      "You are hired! Work from home, 2 hours a day, 3000 per month. To start, pay the registration fee and send a photo of your ID.",
    warningSigns: [
      "You are hired without an interview",
      "The pay is much too high for the work",
      "You must pay before you start",
    ],
    protectionSteps: [
      "Find the company's website and phone number yourself",
      "Never pay to get a job",
      "Share documents only after you sign a real contract",
    ],
  },
  {
    title: "Prize scam",
    channel: "Social media",
    summary: "You won something you never entered.",
    howItWorks:
      "To get the prize you pay for shipping or give personal data. There is no prize.",
    example:
      "Congratulations, you have won a new phone! Claim your prize now, pay only the shipping: http://winner-page.example",
    warningSigns: [
      "You did not enter any competition",
      "You must pay to receive a free prize",
      "The page is new and has few posts",
    ],
    protectionSteps: [
      "Look for the company's official page and compare",
      "Never pay to receive a prize",
      "Do not share the post, it spreads the scam",
    ],
  },
];

const questions = [
  {
    sender: "Unknown number",
    message:
      "Your parcel is waiting. Pay 1.99 for customs today or it goes back: http://parcel-fee.example",
    isScam: true,
    explanation:
      "A small fee, a short deadline and an unknown link. The goal is your card number, not the 1.99.",
  },
  {
    sender: "Your dentist",
    message:
      "Reminder: your appointment is on Tuesday at 10:00. If you cannot come, please call our office.",
    isScam: false,
    explanation:
      "It mentions an appointment you know about and has no link. It asks for no money or data. If you are unsure, call the number you already have.",
  },
  {
    sender: "Your bank (phone call)",
    message:
      "We see a theft on your account. Tell me the code from the SMS so I can stop it.",
    isScam: true,
    explanation:
      "The code approves a payment. A real bank never asks you to read it aloud. Hang up and call the number on your card.",
  },
  {
    sender: "Unknown number",
    message: "Hi dad, my phone broke. This is my new number, text me here.",
    isScam: true,
    explanation:
      "This is how the family emergency scam starts. The request for money comes later. Call the old number first.",
  },
  {
    sender: "Login service",
    message:
      "Your login code is 482 913. Do not share it with anyone. We will never ask you for it.",
    isScam: false,
    explanation:
      "If you are logging in at this moment, this is a normal code message. If you are not, somebody may have your password, so change it.",
  },
  {
    sender: "Buyer on a marketplace",
    message:
      "I paid for your bicycle. Enter your card details on this page to receive the money.",
    isScam: true,
    explanation:
      "Nobody needs your card details to pay you. Stay inside the marketplace's own payment system.",
  },
  {
    sender: "Your university",
    message:
      "The library is closed on Friday. Books due that day can be returned on Monday without a fine.",
    isScam: false,
    explanation:
      "It only gives information. It has no link, no deadline and asks you for nothing.",
  },
  {
    sender: "New friend on social media",
    message:
      "I make a guaranteed profit every week with crypto. I can show you how, start with only 100.",
    isScam: true,
    explanation:
      "No investment has a guaranteed profit. The account balance they show you is invented.",
  },
];

const exampleReports = [
  {
    scamId: 2,
    channel: "SMS",
    message:
      "Your package could not be delivered. Confirm your address and pay the fee today: http://delivery-help.example",
    receivedOn: "2026-12-14",
    redFlags: ["Urgent deadline", "Asks for payment", "Suspicious link"],
  },
  {
    scamId: 4,
    channel: "SMS",
    message:
      "Hi mum, I dropped my phone in water. This is my new number. Are you home?",
    receivedOn: "2026-12-10",
    redFlags: ["New or unknown number"],
  },
  {
    scamId: 1,
    channel: "Email",
    message:
      "Dear customer, your mailbox is full and will be deleted. Confirm your password here: http://mailbox-space.example",
    receivedOn: "2026-12-03",
    redFlags: ["Threat", "Asks for private data", "Suspicious link"],
  },
  {
    scamId: 10,
    channel: "Social media",
    message:
      "Congratulations! You were chosen as our winner. Send us your card number so we can pay you the prize.",
    receivedOn: "2026-11-27",
    redFlags: ["Too good to be true", "Asks for private data"],
  },
];

module.exports = { scams, questions, exampleReports };
