import { rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

rmSync(path.join(root, "dist"), { recursive: true, force: true });
run(["tools/build-seed.ts"]);
run(["node_modules/typescript/bin/tsc", "-p", "tsconfig.build.json"]);
await build({
  absWorkingDir: root,
  entryPoints: ["src/client.ts"],
  outfile: "dist/client.js",
  format: "cjs",
  target: "es2022",
  logLevel: "info",
});
