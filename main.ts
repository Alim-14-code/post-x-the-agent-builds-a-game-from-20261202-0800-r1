// Entrypoint: copies POST.json from the repository into the output directory.
// The house reads the post's address from there; nothing else is written.
// Runs the same way the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const post = readFileSync(join(botDir, "POST.json"));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POST.json"), post);
