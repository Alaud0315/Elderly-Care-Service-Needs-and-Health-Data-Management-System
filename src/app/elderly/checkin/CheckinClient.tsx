"use client";

import { useState, useCallback } from "react";
import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { submitCheckin } from "./actions";

type Status = "idle" | "loading" | "success" | "checked-in" | "error";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return "早上好";
  if (hour >= 12 && hour < 18) return "下午好";
  return "晚上好";
}

function formatDate(): string {
  const d = new Date();
  const weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`;
}

export function CheckinClient({
  initialCheckedIn,
  initialTime,
}: {
  initialCheckedIn: boolean;
  initialTime: string;
}) {
  const [status, setStatus] = useState<Status>(initialCheckedIn ? "checked-in" : "idle");
  const [checkinTime, setCheckinTime] = useState(initialTime);

  const handleCheckin = useCallback(async () => {
    setStatus("loading");
    try {
      const r = await submitCheckin();
      if (r.success) {
        setCheckinTime(r.time ?? "");
        setStatus(r.alreadyCheckedIn ? "checked-in" : "success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  const handleRetry = useCallback(() => setStatus("idle"), []);

  const greeting = getGreeting();
  const dateStr = formatDate();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <p className="mb-2 text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
        {dateStr}
      </p>

      {status === "idle" && <IdleView greeting={greeting} onCheckin={handleCheckin} />}
      {status === "loading" && <LoadingView greeting={greeting} />}
      {status === "success" && <SuccessView dateStr={dateStr} time={checkinTime} />}
      {status === "checked-in" && <CheckedInView dateStr={dateStr} time={checkinTime} />}
      {status === "error" && <ErrorView greeting={greeting} onRetry={handleRetry} />}
    </div>
  );
}

function IdleView({ greeting, onCheckin }: { greeting: string; onCheckin: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-8 animate-[fadeIn_200ms_var(--ease-standard)]">
      <h1 className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        {greeting}
      </h1>
      <button
        onClick={onCheckin}
        className="flex min-h-[80px] w-full items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-morning-moss)] text-[var(--font-size-elderly-title)] font-semibold text-white transition-all duration-200 ease-[var(--ease-standard)] hover:bg-[var(--color-morning-moss-dark)] hover:shadow-[var(--shadow-hover)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]"
        aria-label="每日打卡：确认我今天一切正常"
      >
        我今天很好 ✓
      </button>
      <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
        点击确认您今天一切正常
      </p>
    </div>
  );
}

function LoadingView({ greeting }: { greeting: string }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-8">
      <h1 className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        {greeting}
      </h1>
      <div
        className="flex min-h-[80px] w-full items-center justify-center gap-3 rounded-[var(--radius-lg)] bg-[var(--color-morning-moss-light)] text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-morning-moss-dark)]"
        role="status"
        aria-label="正在确认打卡"
      >
        <Loader2 className="animate-spin" size={28} strokeWidth={2.5} />
        正在确认...
      </div>
    </div>
  );
}

function SuccessView({ dateStr, time }: { dateStr: string; time: string }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-4 animate-[fadeInUp_300ms_var(--ease-standard)]">
      <CheckCircle2
        size={72}
        className="text-[var(--color-morning-moss)] animate-[checkmarkPop_300ms_var(--ease-standard)]"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <h1 className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        打卡成功
      </h1>
      <p className="text-[var(--font-size-elderly-title)] font-medium text-[var(--color-deep-ink)]">
        您今天一切正常
      </p>
      <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
        {dateStr} {time}
      </p>
    </div>
  );
}

function CheckedInView({ dateStr, time }: { dateStr: string; time: string }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-4">
      <CheckCircle2 size={72} className="text-[var(--color-morning-moss)]" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        您今天已打卡 ✓
      </h1>
      <p className="text-[var(--font-size-elderly-title)] font-medium text-[var(--color-deep-ink)]">
        一切正常，请放心
      </p>
      <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
        {dateStr} {time}
      </p>
    </div>
  );
}

function ErrorView({ greeting, onRetry }: { greeting: string; onRetry: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-6 animate-[fadeIn_200ms_var(--ease-standard)]">
      <h1 className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        {greeting}
      </h1>
      <p className="text-[var(--font-size-elderly-title)] font-medium text-[var(--color-warm-amber)]">
        网络似乎不太好
      </p>
      <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">请再试一次</p>
      <button
        onClick={onRetry}
        className="flex min-h-[64px] w-full items-center justify-center gap-2 rounded-[var(--radius-lg)] bg-[var(--color-morning-moss)] text-[var(--font-size-elderly-title)] font-semibold text-white transition-all duration-200 ease-[var(--ease-standard)] hover:bg-[var(--color-morning-moss-dark)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]"
        aria-label="重新尝试打卡"
      >
        <RefreshCw size={24} strokeWidth={2.5} />
        再试一次
      </button>
    </div>
  );
}
