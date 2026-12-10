// Lets `node --test` resolve the app's "@/..." imports (jsconfig paths) to src/, adding ".js".
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
      const SRC = ${JSON.stringify(new URL("../src/", import.meta.url).href)};
      export async function resolve(specifier, context, next) {
        if (specifier.startsWith("@/")) {
          const rest = specifier.slice(2);
          return next(SRC + (/\\.[a-z]+$/i.test(rest) ? rest : rest + ".js"), context);
        }
        return next(specifier, context);
      }
    `),
);
