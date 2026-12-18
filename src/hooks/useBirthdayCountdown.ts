"use client";

import { useEffect, useMemo, useState } from "react";
import { calculateBirthdayStatus } from "@/lib/birthday-utils";
import { CountdownTime } from "@/types/birthday";

export function useBirthdayCountdown(
  dateOfBirth: string | null
): CountdownTime | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    if (!dateOfBirth) return;

    const immediate = window.setTimeout(() => {
      setNow(new Date());
    }, 0);

    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(timer);
    };
  }, [dateOfBirth]);

  return useMemo(() => {
    if (!dateOfBirth || !now) return null;
    return calculateBirthdayStatus(dateOfBirth, now);
  }, [dateOfBirth, now]);
}
