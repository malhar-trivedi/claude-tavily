import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { filterRelevant } from "./filter.js";
import { synthesize } from "./synthesize.js";
import { finalizeReport } from "./report.js";
import { captureFixture, parseInputFile } from "./capture.js";

async function main() {
  if (existsSync("server/.env")) process.loadEnvFile("server/.env");
  const [cmd, id] = process.argv.slice(2);
  if ((cmd !== "capture" && cmd !== "synth") || !id) {
    console.error("usage: tsx server/src/cli.ts capture|synth <id>");
    process.exit(1);
  }
  if (cmd === "synth") {
    const fx = JSON.parse(readFileSync(`server/fixtures/${id}.raw.json`, "utf8"));
    const { kept } = filterRelevant(fx.results, fx.profile);
    const synthesis = await synthesize(fx.profile, fx.plan, kept);
    const report = finalizeReport({ synthesis, profile: fx.profile, plan: fx.plan, retrieved: fx.results.length, kept, replay: true });
    mkdirSync("web/public/replays", { recursive: true });
    writeFileSync(`web/public/replays/${id}.json`, JSON.stringify(report, null, 2) + "\n");
    console.log(`${id}: rating=${report.rating} findings=${report.findings.length} funnel=${JSON.stringify(report.funnel)}`);
    return;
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
