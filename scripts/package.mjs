import { cp, mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const distRoot = path.join(repositoryRoot, "dist");
const stagingRoot = path.join(distRoot, "tab-number-styler");
const archivePath = path.join(distRoot, "tab-number-styler.zip");

await rm(distRoot, { recursive: true, force: true });
await mkdir(stagingRoot, { recursive: true });
await cp(path.join(repositoryRoot, "extension"), stagingRoot, { recursive: true });

const zip = spawnSync("zip", ["-qr", archivePath, "."], {
  cwd: stagingRoot,
  stdio: "inherit"
});

if (zip.status !== 0) {
  throw new Error("Unable to create extension archive with zip");
}

process.stdout.write(`Created ${archivePath}\n`);
