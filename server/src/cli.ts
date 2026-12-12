import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { captureFixture, parseInputFile } from "./capture.js";

async function main() {
  if (existsSync("server/.env")) process.loadEnvFile("server/.env");
  const [cmd, id] = process.argv.slice(2);
  if (cmd !== "capture" || !id) {
    console.error("usage: tsx server/src/cli.ts capture <id>");
    process.exit(1);
  }
  const inFile = `server/fixtures/${id}.input.txt`;
  const outFile = `server/fixtures/${id}.raw.json`;
  const fx = await captureFixture(parseInputFile(readFileSync(inFile, "utf8")));
  mkdirSync("server/fixtures", { recursive: true });
  writeFileSync(outFile, JSON.stringify(fx, null, 2) + "\n");
  console.log(`profile: city=${fx.profile.city} hoa=${fx.profile.hoa.present} (${fx.profile.hoa.legalName})`);
  for (const m of fx.plan.modules) {
    const n = fx.results.filter((r) => r.moduleId === m.id).length;
    const err = fx.errors.find((e) => e.moduleId === m.id);
    console.log(`${m.id}: ${n} results${err ? ` ERROR ${err.message}` : ""} | ${m.query}`);
  }
  console.log(`total ${fx.timingsMs.total} ms -> ${outFile}`);
}

main().catch((e) => {
  console.error(String(e?.message ?? e));
  process.exit(1);
});
