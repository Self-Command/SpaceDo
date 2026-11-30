import { execSync } from "node:child_process"
import fs from "node:fs"

const sha = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim()
fs.writeFileSync(
  "src/lib/build-info.generated.json",
  JSON.stringify({ commitSha: sha, commitShortSha: sha.slice(0, 7) }, null, 2) + "\n"
)
console.log("build info written:", sha.slice(0, 7))
