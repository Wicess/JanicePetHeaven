import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

/**
 * eslint-config-next@15 still ships its shareable configs in the legacy
 * eslintrc shape (`{ extends, rules }`) rather than as flat-config arrays, and
 * declares no "exports" map. Spreading them straight into a flat config —
 * which is what this file used to do — fails twice over: ESM cannot resolve
 * the extensionless subpath, and the resolved object is not iterable. Neither
 * error mentions linting, so `npm run lint` simply crashed and no rule had run
 * against this codebase.
 *
 * FlatCompat translates the legacy shape, and is what create-next-app itself
 * generates for Next 15 + ESLint 9.
 */
const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
});

const eslintConfig = [
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
