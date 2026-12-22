import { defineConfig, globalIgnores } from "eslint/config";
import react from "@eslint-react/eslint-plugin";
import next from "@next/eslint-plugin-next";
import importPlugin from "eslint-plugin-import-x";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    ".next/**",
    ".next-dev/**",
    "public/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "test-results/**",
    "playwright-report/**",
    ".open-next/**",
    ".wrangler/**",
  ]),

  {
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    extends: [
      next.configs["core-web-vitals"],
      react.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      parser: tseslint.parser,
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { "import-x": importPlugin, "jsx-a11y": jsxA11y },
    rules: {
      "@next/next/no-img-element": "off",
      "react-hooks/immutability": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "import-x/no-anonymous-default-export": "warn",
      "jsx-a11y/alt-text": ["warn", { elements: ["img"], img: ["Image"] }],
      "jsx-a11y/aria-props": "warn",
      "jsx-a11y/aria-proptypes": "warn",
      "jsx-a11y/aria-unsupported-elements": "warn",
      "jsx-a11y/role-has-required-aria-props": "warn",
      "jsx-a11y/role-supports-aria-props": "warn",
    },
  },
]);
