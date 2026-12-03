import type { ReactNode } from "react";
import { TriangleDownIcon, TriangleUpIcon } from "./icons";
import { assets, type AssetSymbol } from "@/lib/simulation-engine";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const assetOf = (s: AssetSymbol) => assets.find((a) => a.symbol === s)!;
export const units = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 6 });
export const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
export const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4164ae] focus-visible:ring-offset-2";

export function Panel({ children, className = "", testId }: { children: ReactNode; className?: string; testId?: string }) {
  return <section className={`oui-card p-4 sm:p-5 ${className}`} data-testid={testId}>{children}</section>;
}

export function Ticker({ symbol }: { symbol: string }) {
  return <span className="inline-flex min-w-[48px] justify-center rounded-md bg-[#f0f1f4] px-1.5 py-0.5 font-mono text-[12px] text-[#5d616e]">{symbol}</span>;
}

export function Change({ value, testId }: { value: number; testId?: string }) {
  const up = value >= 0;
  return (
    <span className={`inline-flex items-center gap-1 text-[12px] font-medium ${up ? "text-[#1f9a4b]" : "text-[#d24a3c]"}`} data-testid={testId}>
      {up ? <TriangleUpIcon /> : <TriangleDownIcon />}{pct(value)}
    </span>
  );
}

export function Confirm({ open, title, body, action, onCancel, onConfirm, testId }: {
  open: boolean; title: string; body: ReactNode; action: string; onCancel: () => void; onConfirm: () => void; testId: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="bg-[#fbfbfd]" data-testid={testId}>
        <AlertDialogHeader>
          <AlertDialogTitle className="oui-display text-[18px] text-[#202230]">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-[14px] leading-relaxed text-[#4d5160]">{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid={`${testId}-cancel`}>Keep current</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-[#303452] text-white hover:bg-[#3d4266]" data-testid={`${testId}-confirm`}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
