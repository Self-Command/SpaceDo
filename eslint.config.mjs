import { plugin as shadcn } from "@shadcn/lint"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"
import betterTailwindcss from "eslint-plugin-better-tailwindcss"
import { defineConfig, globalIgnores } from "eslint/config"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: { shadcn },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: { "better-tailwindcss": betterTailwindcss },
    settings: {
      "better-tailwindcss": { entryPoint: "src/styles/globals.css" },
    },
    rules: {
      "better-tailwindcss/enforce-canonical-classes": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".ncdai/**",
    "strapi/**",
    // Vendored Plate editor/AI registry files are kept byte-for-byte with
    // the upstream registry; project integration code remains linted.
    "src/registry/components/editor/**",
    "src/registry/plate-ui/**",
    "src/registry/ui/**",
    // Vendored assistant-ui registry components.
    "src/components/assistant-ui/**",
  ]),
])

export default eslintConfig
