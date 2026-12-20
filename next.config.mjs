import path from "node:path";

// Windows Application Control may block the native compiler.
// Point Next's fallback loader at the npm-installed WASM package.
if (process.platform === "win32") {
  process.env.NEXT_TEST_WASM_DIR = path.resolve(
    "node_modules/@next/swc-wasm-nodejs",
  );
}
const config = { devIndicators: false };
export default config;
