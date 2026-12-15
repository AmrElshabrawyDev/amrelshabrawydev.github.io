"use client";

import { useRef, useState, type ComponentProps } from "react";
import { Check, Copy } from "lucide-react";

const LABELS = {
  en: { copy: "Copy", copied: "Copied", aria: "Copy the code" },
  ar: { copy: "نسخ", copied: "تم النسخ", aria: "انسخ الكود" },
};

const COPIED_MS = 2000;

/** A code block with a copy button; the highlighting is already in the HTML */
export function CodeBlock({ uiLang, children, ...props }: ComponentProps<"pre"> & { uiLang: "en" | "ar" }) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const labels = LABELS[uiLang];

  const copy = async () => {
    try {
      // innerText skips the line numbers: they are CSS ::before content
      await navigator.clipboard.writeText(preRef.current?.innerText ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // Clipboard blocked (permissions or an insecure page): the code stays selectable
    }
  };

  return (
    <div className="code-block">
      <button type="button" onClick={copy} className="code-copy" aria-label={labels.aria}>
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
      </button>
      <pre ref={preRef} {...props}>
        {children}
      </pre>
    </div>
  );
}
