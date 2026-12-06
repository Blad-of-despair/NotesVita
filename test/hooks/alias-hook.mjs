import { pathToFileURL } from "node:url";
import path from "node:path";

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const fileUrl = pathToFileURL(path.join(process.cwd(), specifier.slice(2)));
    return nextResolve(fileUrl.href, context);
  }
  return nextResolve(specifier, context);
}
