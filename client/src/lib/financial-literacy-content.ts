import {
  BarChart3,
  Briefcase,
  Car,
  Home,
  Palette,
  Pin,
  Sprout,
  Stethoscope,
  Store,
  TrendingUp,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const FL_CHAPTER_ID = "financial-literacy";
export const FL_LESSON_COUNT = 11;
export const FL_LESSON_XP = 10;
export const FL_COMPLETE_PATH = `/learn/${FL_CHAPTER_ID}/complete`;

export type InfoCard = { icon: LucideIcon; title: string; text: string };

export type LessonBlock =
  | { kind: "paragraphs"; items: string[]; bold?: boolean }
  | { kind: "concept"; label?: string; title?: string; text: string }
  | { kind: "cards"; items: InfoCard[] }
  | { kind: "quote"; text: string }
  | { kind: "checklist"; intro: string; items: string[] }
  | { kind: "practice" };

export type LessonCheck = {
  kind: "quiz" | "reflect";
  question: string;
  options: string[];
  /** index of the correct option; omitted for reflections */
  correct?: number;
};

export type LessonMedia =
  | { kind: "video" }
  | { kind: "profile"; initial: string; caption: string }
  | { kind: "label"; text: string };

export type FLLessonContent = {
  number: number;
  heading: string;
  media: LessonMedia;
  blocks: LessonBlock[];
  check?: LessonCheck;
};

const fixedVariableCards: InfoCard[] = [
  {
    icon: Pin,
    title: "Fixed expenses",
    text: "Stay consistent each month: rent, car payments, insurance, phone plans, student loans",
  },
  {
    icon: BarChart3,
    title: "Variable expenses",
    text: "Fluctuate month to month: groceries, gas, dining out, entertainment, clothing, travel",
  },
];

export const flLessonContent: Record<number, FLLessonContent> = {
  2: {
    number: 2,
    heading: "Why financial literacy matters",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Many adults struggle with basic financial concepts such as interest, inflation, and diversification, and that gap can make it harder to save, invest, and prepare for unexpected expenses. Most people spend around forty hours a week earning money, yet very few spend even one hour a week learning how money works. That's like spending years learning to cook without ever reading a recipe.",
        ],
      },
      {
        kind: "concept",
        label: "Key concept",
        text: "Financial literacy is the ability to understand and use financial skills, budgeting, saving, borrowing responsibly, investing, understanding credit, and planning for the future, to make informed decisions. It's not about becoming rich overnight. It's about giving yourself more choices.",
      },
    ],
    check: {
      kind: "quiz",
      question: "What does financial literacy really give you?",
      options: [
        "A guarantee you'll get rich",
        "More choices and the confidence to decide based on facts",
        "Nothing, it is just theory",
      ],
      correct: 1,
    },
  },
  3: {
    number: 3,
    heading: "What is income?",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Income is any money that flows into your life. Most people think of a paycheck, but income can also come from freelancing, owning a business, selling products online, rideshare driving, dividends, rental properties, royalties, or interest on savings. Financial professionals often call this cash inflow.",
        ],
      },
      {
        kind: "concept",
        label: "Key concept",
        text: "Think of your finances as a lake. Every paycheck, side hustle, or dividend payment is a stream pouring water into that lake. The larger and more consistent your streams, the easier it is to build financial security.",
      },
      {
        kind: "cards",
        items: [
          { icon: Briefcase, title: "A job or salary", text: "Full-time, part-time, or freelance work" },
          { icon: Store, title: "A business", text: "Selling products or services" },
          { icon: TrendingUp, title: "Investments", text: "Dividends, interest, rental income" },
          { icon: Palette, title: "Creative work", text: "Royalties from books, music, or content" },
        ],
      },
    ],
    check: {
      kind: "quiz",
      question: "Which of these counts as income?",
      options: [
        "Money sitting unused in a closet",
        "A dividend payment from stocks you own",
        "The value of your car",
      ],
      correct: 1,
    },
  },
  4: {
    number: 4,
    heading: "Active vs passive income",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Most people begin their financial journey earning active income, money that requires your time and effort. If you stop working, it usually stops too. Passive income is money earned from assets or systems that keep producing income after much of the initial work is done. It doesn't mean doing nothing: many passive income sources take years of preparation before producing consistent results.",
        ],
      },
      {
        kind: "cards",
        items: [
          {
            icon: Wrench,
            title: "Active income",
            text: "Salaries, hourly wages, consulting, freelance and gig work, commissions",
          },
          {
            icon: Sprout,
            title: "Passive income",
            text: "Dividend payments, rental income, royalties, interest, low-involvement businesses",
          },
        ],
      },
      {
        kind: "quote",
        text: "Real world example: Alex and Jordan both earn $65,000 a year. Alex spends every dollar. Jordan saves 15% and invests in diversified ETFs. Five years later, Jordan has begun building passive income, not by earning more, but through different decisions with the same income.",
      },
    ],
    check: {
      kind: "quiz",
      question: "Which of these is passive income?",
      options: ["Your hourly wage", "Dividends from stocks you own", "Tips from a shift"],
      correct: 1,
    },
  },
  5: {
    number: 5,
    heading: "What are expenses?",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "If income is money entering your life, expenses are money leaving it: housing, food, transportation, utilities, healthcare, insurance, entertainment. Every expense represents a choice about where your money goes. Managing expenses isn't about eliminating everything enjoyable, it's about making intentional decisions that support your long-term goals.",
        ],
      },
      {
        kind: "cards",
        items: [
          { icon: Home, title: "Housing", text: "Rent or mortgage payments" },
          { icon: UtensilsCrossed, title: "Food", text: "Groceries and dining out" },
          { icon: Car, title: "Transportation", text: "Gas, transit, car payments" },
          { icon: Stethoscope, title: "Healthcare & insurance", text: "Premiums and medical costs" },
        ],
      },
    ],
    check: {
      kind: "quiz",
      question: "Managing expenses mainly means...",
      options: [
        "Eliminating everything enjoyable",
        "Making intentional choices that support your goals",
        "Spending exactly what you earn",
      ],
      correct: 1,
    },
  },
  6: {
    number: 6,
    heading: "Fixed vs variable expenses",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Understanding the difference between fixed and variable expenses is one of the first steps toward creating an effective budget.",
        ],
      },
      { kind: "cards", items: fixedVariableCards },
      {
        kind: "concept",
        label: "Key concept",
        text: "Variable expenses often provide the greatest opportunity to improve cash flow, because they can usually be adjusted more easily than fixed expenses.",
      },
    ],
    check: {
      kind: "quiz",
      question: "Which one changes month to month?",
      options: ["Rent", "Groceries", "Car loan payment"],
      correct: 1,
    },
  },
  7: {
    number: 7,
    heading: "Understanding cash flow",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Cash flow measures the movement of money into and out of your life. It answers one simple question: after paying your bills, is there money left over?",
        ],
      },
      { kind: "cards", items: fixedVariableCards },
      {
        kind: "concept",
        title: "Income - Expenses = Cash flow",
        text: "Positive cash flow (income exceeds expenses) creates opportunities to save, invest, and reduce debt. Negative cash flow (expenses exceed income) creates stress and often leads to borrowing.",
      },
    ],
    check: {
      kind: "quiz",
      question: "If expenses are higher than income, cash flow is...",
      options: ["Positive", "Negative", "Zero"],
      correct: 1,
    },
  },
  8: {
    number: 8,
    heading: "Lifestyle inflation",
    media: { kind: "video" },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Imagine receiving a raise, then upgrading your apartment, buying a newer car, adding streaming subscriptions, and dining out more. Before long your spending has increased at nearly the same rate as your income. This is lifestyle inflation.",
        ],
      },
      { kind: "cards", items: fixedVariableCards },
      {
        kind: "concept",
        label: "Key Concept",
        text: "Lifestyle inflation isn't always bad, it's natural to improve your quality of life as income grows. The danger is when spending increases so quickly that saving and investing never improve. Successful investors intentionally let part of every raise strengthen their financial future.",
      },
    ],
    check: {
      kind: "quiz",
      question: "What's the safest habit when you get a raise?",
      options: [
        "Automatically raise every expense to match",
        "Let part of the raise strengthen savings and investing",
        "Ignore your budget entirely",
      ],
      correct: 1,
    },
  },
  9: {
    number: 9,
    heading: "Maya's wake-up call",
    media: {
      kind: "profile",
      initial: "M",
      caption: "Maya · 27 · Marketing Manager · first year in her career, $58,000 salary",
    },
    blocks: [
      {
        kind: "paragraphs",
        items: [
          "Maya accepted her first professional position earning $58,000 annually. She felt financially comfortable for the first time in her life.",
          "Six months later, she noticed she still had very little savings. After reviewing her bank statements, she discovered she had spent nearly $3,000 on restaurant meals, coffee, impulse purchases, and subscription services. None of those purchases seemed significant individually. Together, they represented a substantial portion of her income.",
        ],
      },
      {
        kind: "quote",
        text: "The lesson wasn't that coffee caused the problem. The lesson was that awareness creates opportunity.",
      },
    ],
    check: {
      kind: "reflect",
      question: "Where might small, easy-to-ignore purchases be adding up in your own spending?",
      options: ["Restaurants and takeout", "Subscriptions I forgot about", "Impulse online purchases"],
    },
  },
  10: {
    number: 10,
    heading: "Key takeaways",
    media: { kind: "label", text: "Recap" },
    blocks: [
      {
        kind: "checklist",
        intro: "Building wealth begins long before purchasing your first investment.",
        items: [
          "Income provides opportunity",
          "Expenses determine how much opportunity remains",
          "Cash flow reveals whether your habits support your goals",
          "The investors who build wealth aren't necessarily the highest earners",
          "They understand where money comes from, where it goes, and how to direct the difference",
        ],
      },
      {
        kind: "quote",
        text: "Coach Bridge's Corner: The best investment I ever made wasn't in a company. It was in learning. No one is born understanding these concepts. We all start somewhere.",
      },
      { kind: "practice" },
    ],
  },
};

export const flQuizQuestions: LessonCheck[] = [
  {
    kind: "quiz",
    question: "Which of these is passive income?",
    options: ["A salary from your job", "Dividend payments from stocks", "Tips from a shift"],
    correct: 1,
  },
  {
    kind: "quiz",
    question: "What does positive cash flow mean?",
    options: ["Expenses exceed income", "Income exceeds expenses", "Income equals zero"],
    correct: 1,
  },
];
