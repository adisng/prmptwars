import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";

describe("client-side security scan", () => {
  it("never references GEMINI_API_KEY or GROQ_API_KEY in client components or page.tsx", () => {
    const clientDirs = [
      path.resolve(process.cwd(), "src/components"),
      path.resolve(process.cwd(), "src/app/page.tsx"),
    ];

    const filesToCheck: string[] = [];
    for (const target of clientDirs) {
      if (fs.statSync(target).isDirectory()) {
        for (const entry of fs.readdirSync(target)) {
          if (entry.endsWith(".tsx") || entry.endsWith(".ts")) {
            filesToCheck.push(path.join(target, entry));
          }
        }
      } else {
        filesToCheck.push(target);
      }
    }

    for (const file of filesToCheck) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toContain("GEMINI_API_KEY");
      expect(content).not.toContain("GROQ_API_KEY");
      expect(content).not.toContain("AUTH_SECRET");
      expect(content).not.toContain("AUTH_GOOGLE_SECRET");
    }
  });
});
