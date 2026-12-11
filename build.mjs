import { readFile } from "node:fs/promises";
import tailwindcss from "@tailwindcss/postcss";
import esbuild from "esbuild";
import postcss from "postcss";

const dev = process.argv.includes("--dev");
const appStyles = postcss([tailwindcss({ optimize: false })]);
const options = {
  entryPoints: ["app.jsx"],
  bundle: true,
  minify: !dev,
  outfile: "app.js",
  logLevel: "info",
  plugins: [{
    name: "tailwind",
    setup(build) {
      build.onLoad({ filter: /app\.tailwind\.css$/ }, async ({ path }) => {
        const source = await readFile(path, "utf8");
        const result = await appStyles.process(source, { from: path });
        return {
          contents: result.css,
          loader: "css",
          watchFiles: result.messages
            .filter((message) => message.type === "dependency")
            .map((message) => message.file),
        };
      });
    },
  }],
};

if (dev) {
  const app = await esbuild.context(options);
  await app.watch();
  await app.serve({ servedir: "." });
} else {
  await esbuild.build(options);
}
