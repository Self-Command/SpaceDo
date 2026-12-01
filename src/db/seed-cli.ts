import { seedIfEmpty } from "./seed"

async function main() {
  await seedIfEmpty()
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
