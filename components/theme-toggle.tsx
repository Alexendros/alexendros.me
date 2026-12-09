"use client";

import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { useI18n } from "@/lib/i18n";

type ThemeValue = "light" | "dark" | "system";

const CHOICES: readonly ThemeValue[] = ["light", "dark", "system"];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const [status, setStatus] = useState("");

  return (
    <>
      <div className="segment" role="group" aria-label={t("theme.groupLabel")}>
        {CHOICES.map((value) => {
          const label = t(`theme.${value}`);
          return (
            <button
              key={value}
              type="button"
              data-choice={value}
              aria-pressed={theme === value}
              aria-label={t("theme.select").replace("{theme}", label)}
              onClick={() => {
                if (theme === value) return;
                setTheme(value);
                setStatus(t("theme.announced").replace("{theme}", label));
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p className="ds-vh" aria-live="polite">
        {status}
      </p>
    </>
  );
}
