/**
 * Bundlers (Vite, Next, webpack) statically replace `process.env.NODE_ENV`.
 * Declaring it here avoids pulling in @types/node for a browser package.
 */
declare const process: { env: { NODE_ENV?: string } };
