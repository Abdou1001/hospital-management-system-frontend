import {access, cp, mkdir, rm} from "node:fs/promises";
import {constants} from "node:fs";
import {resolve} from "node:path";

const root = process.cwd();
const nextDirectory = resolve(root, ".next");
const standaloneDirectory = resolve(nextDirectory, "standalone");
const serverFile = resolve(standaloneDirectory, "server.js");
const staticSource = resolve(nextDirectory, "static");
const staticDestination = resolve(standaloneDirectory, ".next", "static");
const publicSource = resolve(root, "public");
const publicDestination = resolve(standaloneDirectory, "public");

/** Throws a clear error when a successful standalone build is unavailable. */
async function requireDirectory(path, message) {
    try {
        await access(path, constants.R_OK);
    } catch {
        throw new Error(message);
    }
}

/** Replaces a distribution directory so assets always belong to the current build. */
async function copyBuildDirectory(source, destination) {
    await rm(destination, {recursive: true, force: true});
    await mkdir(resolve(destination, ".."), {recursive: true});
    await cp(source, destination, {recursive: true});
}

await requireDirectory(
    serverFile,
    "Standalone server was not created. Run a successful `npm run build` first.",
);
await requireDirectory(
    staticSource,
    "Next static assets are missing. The build is incomplete and standalone packaging was skipped.",
);

await copyBuildDirectory(staticSource, staticDestination);

try {
    await access(publicSource, constants.R_OK);
    await copyBuildDirectory(publicSource, publicDestination);
    console.log("Copied public assets into the standalone distribution.");
} catch {
    console.log("No public directory found; skipping public asset packaging.");
}

console.log("Standalone distribution is ready: .next/standalone/server.js");
