import { fileURLToPath } from "node:url";
const config = {
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/tests/**/*.test.{js,jsx}"],
    environment: "jsdom",
    setupFiles: ["./src/tests/setup.js"],
  },
};
export default config;
