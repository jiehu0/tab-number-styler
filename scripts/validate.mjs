import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const extensionRoot = path.join(repositoryRoot, "extension");
const manifestPath = path.join(extensionRoot, "manifest.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

if (manifest.manifest_version !== 3) {
  throw new Error("manifest.json must use Manifest V3");
}

const referencedFiles = [
  manifest.background?.service_worker,
  manifest.action?.default_popup,
  manifest.options_page,
  ...manifest.content_scripts.flatMap((entry) => entry.js),
  ...Object.values(manifest.icons || {}),
  ...Object.values(manifest.action?.default_icon || {})
].filter(Boolean);

await Promise.all(referencedFiles.map((file) => access(path.join(extensionRoot, file))));

if (!manifest.permissions.every((permission) => permission === "storage")) {
  throw new Error("Unexpected extension permission found");
}

process.stdout.write(`Validated Manifest V${manifest.manifest_version} and ${referencedFiles.length} referenced files.\n`);
