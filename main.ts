// Wallet Horoscopes for Next Week — entry runner (Node 22, stdlib only).
//
// Writes the locked one-line horoscope to the output path, resolved in
// this order:
//   1. MAKEFUN_OUTPUT_DIR  -> <dir>/entry.txt
//   2. OUTPUT_PATH         -> used as given (file path)
//   3. argv[2]             -> directory -> <dir>/entry.txt, file -> as given
//   4. /output/entry.txt
//
// Absolute paths are honoured exactly as supplied; relative paths resolve
// against process.cwd(). Nothing is ever written under the repo directory.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

const HOROSCOPE =
  "Next week your wallet gains the coin you forgot, loses the one you chased, still checks the chart at 3am.";

const FALLBACK_PATH = "/output/entry.txt";
const ENTRY_NAME = "entry.txt";

function asFilePath(raw: string): string {
  // Absolute stays exactly as given; relative resolves from the cwd.
  const candidate = isAbsolute(raw) ? raw : resolve(process.cwd(), raw);
  try {
    if (statSync(candidate).isDirectory()) return join(candidate, ENTRY_NAME);
  } catch {
    // Missing path: a trailing entry.txt means file, anything else is a dir.
    if (!candidate.endsWith(`/${ENTRY_NAME}`)) return join(candidate, ENTRY_NAME);
  }
  return candidate;
}

function pickTarget(): string {
  const dirEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirEnv && dirEnv.trim() !== "") {
    const dir = isAbsolute(dirEnv) ? dirEnv : resolve(process.cwd(), dirEnv);
    return join(dir, ENTRY_NAME);
  }

  const outEnv = process.env.OUTPUT_PATH;
  if (outEnv && outEnv.trim() !== "") {
    return isAbsolute(outEnv) ? outEnv : resolve(process.cwd(), outEnv);
  }

  const arg = process.argv[2];
  if (arg && arg.trim() !== "") return asFilePath(arg);

  return FALLBACK_PATH;
}

function main(): void {
  const target = pickTarget();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, HOROSCOPE, "utf8");
}

main();
