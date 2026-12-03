import lessonIconSheet from "@/assets/module-icons.png";

type SpritePosition = {
  column: number;
  row: number;
  label: string;
};

// The supplied artwork is a transparent 4 × 3 sprite sheet. The positions
// follow the lesson order, using the most relevant illustration for each topic.
const spritePositions: SpritePosition[] = [
  { column: 0, row: 0, label: "Financial literacy and budgeting illustration" },
  { column: 1, row: 0, label: "Stock market illustration" },
  { column: 2, row: 0, label: "Ticker symbols and market data illustration" },
  { column: 1, row: 1, label: "Types of stocks illustration" },
  { column: 3, row: 0, label: "ETF and index investing illustration" },
  { column: 0, row: 1, label: "Portfolio building and risk management illustration" },
  { column: 2, row: 1, label: "Annual reports and company analysis illustration" },
  { column: 0, row: 2, label: "Market psychology illustration" },
  { column: 2, row: 2, label: "Trading fundamentals and technical analysis illustration" },
  { column: 3, row: 2, label: "Alternative investing and long-term wealth illustration" },
];

export function ModuleIllustration({
  index,
  className = "h-28 w-28",
}: {
  index: number;
  className?: string;
}) {
  const sprite = spritePositions[index] ?? spritePositions[0];
  const horizontalPosition = (sprite.column / 3) * 100;
  const verticalPosition = (sprite.row / 2) * 100;

  return (
    <div
      className={`relative shrink-0 ${className}`}
      role="img"
      aria-label={sprite.label}
      data-testid={`img-module-illustration-${index + 1}`}
    >
      <div
        className="absolute inset-0 bg-no-repeat"
        style={{
          backgroundImage: `url(${lessonIconSheet})`,
          backgroundPosition: `${horizontalPosition}% ${verticalPosition}%`,
          backgroundSize: "400% 300%",
        }}
      />
    </div>
  );
}