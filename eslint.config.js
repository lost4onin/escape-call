import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["test-results/**", "playwright-report/**"] },
  js.configs.recommended,
  {
    rules: {
      eqeqeq: "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-restricted-properties": [
        "error",
        { property: "innerHTML", message: "Build nodes and set textContent." },
        { property: "outerHTML", message: "Build nodes and set textContent." },
        { property: "insertAdjacentHTML", message: "Build nodes and set textContent." },
      ],
    },
  },
  { files: ["public/**", "e2e/**"], languageOptions: { globals: globals.browser } },
  {
    // The core is pure: the clock is handed in, never reached for.
    files: ["public/js/core/**"],
    languageOptions: { globals: { document: "off", window: "off", navigator: "off" } },
    rules: {
      "no-restricted-properties": [
        "error",
        { object: "Date", property: "now", message: "Take the time as an argument." },
        { object: "Math", property: "random", message: "Take the random source as an argument." },
      ],
    },
  },
  {
    files: ["scripts/**", "tests/**", "e2e/**", "*.config.js"],
    languageOptions: { globals: globals.node },
  },
];
