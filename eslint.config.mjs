import { FlatCompat } from "@eslint/eslintrc";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

export default [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // O SDK @huggingface/transformers não expõe tipos para o modelo/
    // tokenizer e as mensagens do Web Worker e os JSONs das APIs são
    // dinâmicos por natureza: `any` nessas fronteiras é intencional.
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // next-env.d.ts é gerado pelo Next.js; o triple-slash é dele.
    ignores: [".next/", "node_modules/", "out/", "standalone/", "next-env.d.ts"],
  },
];
