import { mkdir } from "node:fs/promises"
import path from "node:path"
import { build } from "esbuild"

const outputDirectory = path.join(process.cwd(), "public")
const outfile = path.join(outputDirectory, "registry-runtime.js")

await mkdir(outputDirectory, { recursive: true })

await build({
  bundle: true,
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  format: "iife",
  legalComments: "none",
  minify: true,
  outfile,
  platform: "browser",
  stdin: {
    contents: `
      import React from "react";
      import { createRoot } from "react-dom/client";
      import "@tailwindcss/browser";

      window.React = React;
      window.createRoot = createRoot;
    `,
    loader: "tsx",
    resolveDir: process.cwd(),
    sourcefile: "registry-runtime.tsx",
  },
  target: ["es2022"],
})

console.log(
  "registry preview runtime written:",
  path.relative(process.cwd(), outfile)
)
