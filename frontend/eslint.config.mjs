import parser from "@typescript-eslint/parser";

export default [{
  files: ["src/**/*.{ts,tsx}"],
  languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: {
    "no-dupe-keys": "error",
    "no-duplicate-case": "error",
    "no-unreachable": "error",
    "no-unsafe-finally": "error",
    "no-fallthrough": "error",
    "no-debugger": "error",
    "no-constant-binary-expression": "error",
  },
}];
