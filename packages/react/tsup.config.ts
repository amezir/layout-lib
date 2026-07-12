import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.tsx"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  minify: true,
  external: ["react"],
  // Without this the directive is stripped at build time and Next's App Router
  // treats the package as a server component.
  banner: { js: '"use client";' },
});
