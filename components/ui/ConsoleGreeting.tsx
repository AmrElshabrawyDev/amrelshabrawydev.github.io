"use client";

import { useEffect } from "react";
import { SOCIAL } from "@/lib/site";

// Console Easter Egg
const easterEgg = `
%c👋 Hey there, fellow developer!

%cNice to see you checking the code.
Built with React, Next.js, and ❤️

Want to collaborate? Let's connect!
→ ${SOCIAL.email}

`;

// Logged once per page load (React's dev mode runs effects twice)
let greeted = false;

/** Greets developers who open the browser console. Renders nothing. */
export function ConsoleGreeting() {
  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.log(
      easterEgg,
      "font-size: 20px; font-weight: bold; color: #3B82F6",
      "font-size: 14px; color: #94A3B8",
    );
  }, []);

  return null;
}
