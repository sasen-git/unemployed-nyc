// Questionnaire content (handoff §6.2). Copy is exact; edit here to change questions.
// Shape: { id, short, title, help, options: [{ label, sub? }] }
export const QUESTIONS = [
  {
    id: "how",
    short: "How your job ended",
    title: "How did your job end?",
    help: "This affects which benefits you can claim.",
    options: [
      { label: "I was laid off", sub: "Position cut, business closed, or lack of work" },
      { label: "I was fired", sub: "Let go for performance or conduct" },
      { label: "I quit", sub: "Left voluntarily" },
      { label: "My hours were cut", sub: "Still employed, working less" },
    ],
  },
  {
    id: "when",
    short: "Last day of work",
    title: "When was your last day of work?",
    help: "New York asks you to file in your first week of unemployment.",
    options: [
      { label: "Within the last week" },
      { label: "1–4 weeks ago" },
      { label: "1–6 months ago" },
      { label: "More than 6 months ago" },
    ],
  },
  {
    id: "where",
    short: "Where you worked",
    title: "Where did you work?",
    help: "Benefits are usually filed in the state where you worked.",
    options: [
      { label: "New York State" },
      { label: "Another state", sub: "e.g. New Jersey or Connecticut" },
      { label: "Federal government or military" },
      { label: "I was self-employed or a freelancer" },
    ],
  },
  {
    id: "filed",
    short: "Filed yet",
    title: "Have you filed for unemployment yet?",
    help: "Unemployment Insurance through the NYS Department of Labor.",
    options: [{ label: "Not yet" }, { label: "I started but didn’t finish" }, { label: "Yes, I’ve filed" }],
  },
  {
    id: "borough",
    short: "Borough",
    title: "Which borough do you live in?",
    help: "So we can find help near you.",
    options: [
      { label: "Manhattan" },
      { label: "Brooklyn" },
      { label: "Queens" },
      { label: "The Bronx" },
      { label: "Staten Island" },
    ],
  },
];
