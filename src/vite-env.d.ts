/// <reference types="vite/client" />

/**
 * True only while serving with `npm run dev:mock`. Injected by `define` in vite.config.ts,
 * so it is a literal `false` in every build and the sample-data code is dropped.
 */
declare const __USE_MOCK__: boolean;
