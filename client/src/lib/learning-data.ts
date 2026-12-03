export type Lesson = {
  id: string;
  title: string;
  time: string;
  lessonCount: number;
  description: string;
};

export type Question = {
  id: string;
  text: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  explanation: string;
};

export type QuizData = {
  lessonId: string;
  questions: Question[];
};

export type ChapterLesson = {
  number: number;
  title: string;
  time: string;
  locked?: boolean;
};

export const financialLiteracyChapterLessons: ChapterLesson[] = [
  { number: 1, title: "Welcome from STACKS", time: "5 min" },
  { number: 2, title: "Why financial literacy matters", time: "6 min" },
  { number: 3, title: "What is income?", time: "8 min" },
  { number: 4, title: "Active vs passive income", time: "8 min" },
  { number: 5, title: "What are expenses?", time: "7 min" },
  { number: 6, title: "Fixed vs variable expenses", time: "7 min" },
  { number: 7, title: "Understanding cash flow", time: "9 min" },
  { number: 8, title: "Lifestyle inflation", time: "8 min" },
  { number: 9, title: "Maya's Wake-Up Call", time: "8 min" },
  { number: 10, title: "Key takeaways", time: "4 min" },
  { number: 11, title: "Quick quiz", time: "6 min" },
];

export const lessons: Lesson[] = [
  {
    id: "financial-literacy",
    title: "Financial Literacy & Budgeting",
    time: "15 min",
    lessonCount: 8,
    description: "Learn income, expenses, cash flow, savings, budgeting, and strong money habits.",
  },
  {
    id: "stock-market-101",
    title: "Stock Market 101",
    time: "30 min",
    lessonCount: 6,
    description: "Understand stocks, ownership, shareholders, and how the market works.",
  },
  {
    id: "ticker-symbols",
    title: "Ticker Symbols & Market Data",
    time: "28 min",
    lessonCount: 6,
    description: "Learn to read ticker symbols, price, volume, and market information.",
  },
  {
    id: "types-of-stocks",
    title: "Types of Stocks",
    time: "28 min",
    lessonCount: 6,
    description: "Explore growth stocks, dividend stocks, blue chips, and stock categories.",
  },
  {
    id: "etfs-mutual-funds",
    title: "ETFs, Mutual Funds & Index Investing",
    time: "28 min",
    lessonCount: 6,
    description: "Learn diversified investing and how funds work.",
  },
  {
    id: "portfolio-building",
    title: "Portfolio Building & Risk Management",
    time: "28 min",
    lessonCount: 6,
    description: "Understand asset allocation, diversification, and balancing risk.",
  },
  {
    id: "reading-annual-reports",
    title: "Reading Annual Reports & Company Analysis",
    time: "28 min",
    lessonCount: 6,
    description: "Learn how to evaluate business behind stocks.",
  },
  {
    id: "market-psychology",
    title: "Market Psychology, Bubbles & Crashes",
    time: "28 min",
    lessonCount: 6,
    description: "Explore fear, greed, market cycles, and emotional investing.",
  },
  {
    id: "trading-fundamentals",
    title: "Trading Fundamentals & Technical Analysis",
    time: "28 min",
    lessonCount: 6,
    description: "Learn trading basics, chart reading, and risk management.",
  },
  {
    id: "alternative-investing",
    title: "Alternative Investing & Long-Term Wealth",
    time: "28 min",
    lessonCount: 6,
    description: "Explore real estate, REITs, crypto, and broader wealth building.",
  }
];

export const quizzes: Record<string, QuizData> = {
  "financial-literacy": {
    lessonId: "financial-literacy",
    questions: [
      {
        id: "q1",
        text: "What is the primary goal of budgeting?",
        options: [
          { id: "o1", text: "To restrict all spending", isCorrect: false },
          { id: "o2", text: "To track and plan income and expenses", isCorrect: true },
          { id: "o3", text: "To guarantee high investment returns", isCorrect: false },
        ],
        explanation: "Budgeting helps you understand where your money goes and ensures you can cover expenses while saving for the future.",
      }
    ]
  },
  "stock-market-101": {
    lessonId: "stock-market-101",
    questions: [
      {
        id: "q1",
        text: "What does owning a stock represent?",
        options: [
          { id: "o1", text: "A loan to the company", isCorrect: false },
          { id: "o2", text: "Partial ownership in the company", isCorrect: true },
          { id: "o3", text: "A guaranteed dividend", isCorrect: false },
        ],
        explanation: "A stock (or share) represents a fraction of ownership in a business.",
      }
    ]
  },
  "ticker-symbols": {
    lessonId: "ticker-symbols",
    questions: [
      {
        id: "q1",
        text: "What is a ticker symbol?",
        options: [
          { id: "o1", text: "A unique series of letters representing a company", isCorrect: true },
          { id: "o2", text: "The secret code used by brokers to trade", isCorrect: false },
          { id: "o3", text: "The physical document proving stock ownership", isCorrect: false },
        ],
        explanation: "A ticker symbol is a short, unique sequence of characters used to identify a company on an exchange.",
      }
    ]
  },
  "types-of-stocks": {
    lessonId: "types-of-stocks",
    questions: [
      {
        id: "q1",
        text: "What is a characteristic of a dividend stock?",
        options: [
          { id: "o1", text: "It never increases in price", isCorrect: false },
          { id: "o2", text: "It distributes a portion of earnings to shareholders", isCorrect: true },
          { id: "o3", text: "It is only available to institutional investors", isCorrect: false },
        ],
        explanation: "Dividend stocks pay out regular cash dividends from the company's profits to investors.",
      }
    ]
  },
  "etfs-mutual-funds": {
    lessonId: "etfs-mutual-funds",
    questions: [
      {
        id: "q1",
        text: "Which of the following is a primary benefit of ETFs?",
        options: [
          { id: "o1", text: "Guaranteed high returns", isCorrect: false },
          { id: "o2", text: "Instant diversification across many assets", isCorrect: true },
          { id: "o3", text: "Zero risk of losing money", isCorrect: false },
        ],
        explanation: "ETFs hold many different assets, providing instant diversification, which helps spread and lower risk.",
      }
    ]
  },
  "portfolio-building": {
    lessonId: "portfolio-building",
    questions: [
      {
        id: "q1",
        text: "What is asset allocation?",
        options: [
          { id: "o1", text: "Putting all money into the fastest growing stock", isCorrect: false },
          { id: "o2", text: "Dividing a portfolio among different asset categories", isCorrect: true },
          { id: "o3", text: "Selling assets when the market drops", isCorrect: false },
        ],
        explanation: "Asset allocation involves balancing risk and reward by apportioning a portfolio's assets according to your goals.",
      }
    ]
  },
  "reading-annual-reports": {
    lessonId: "reading-annual-reports",
    questions: [
      {
        id: "q1",
        text: "What key statement shows a company's profitability over a period?",
        options: [
          { id: "o1", text: "The Income Statement", isCorrect: true },
          { id: "o2", text: "The Balance Sheet", isCorrect: false },
          { id: "o3", text: "The Cash Flow Statement", isCorrect: false },
        ],
        explanation: "The Income Statement details revenues and expenses, showing net profit or loss.",
      }
    ]
  },
  "market-psychology": {
    lessonId: "market-psychology",
    questions: [
      {
        id: "q1",
        text: "Which emotion often drives investors to buy at a market peak?",
        options: [
          { id: "o1", text: "Fear", isCorrect: false },
          { id: "o2", text: "Greed and FOMO", isCorrect: true },
          { id: "o3", text: "Indifference", isCorrect: false },
        ],
        explanation: "Greed and FOMO push investors to chase skyrocketing prices, often buying at the very top.",
      }
    ]
  },
  "trading-fundamentals": {
    lessonId: "trading-fundamentals",
    questions: [
      {
        id: "q1",
        text: "What does technical analysis primarily rely on?",
        options: [
          { id: "o1", text: "Historical price charts and trading volume", isCorrect: true },
          { id: "o2", text: "Company earnings and management changes", isCorrect: false },
          { id: "o3", text: "Macroeconomic inflation data", isCorrect: false },
        ],
        explanation: "Technical analysis involves studying past market data to forecast future price movements.",
      }
    ]
  },
  "alternative-investing": {
    lessonId: "alternative-investing",
    questions: [
      {
        id: "q1",
        text: "What is an example of an alternative investment?",
        options: [
          { id: "o1", text: "A standard S&P 500 Index Fund", isCorrect: false },
          { id: "o2", text: "A traditional bank savings account", isCorrect: false },
          { id: "o3", text: "Real estate or cryptocurrencies", isCorrect: true },
        ],
        explanation: "Alternative investments fall outside conventional categories. Real estate and crypto are examples.",
      }
    ]
  }
};
