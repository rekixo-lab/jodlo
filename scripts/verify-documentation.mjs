import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mission = "JODLO का लक्ष्य स्थानीय ग्राहकों और वर्करों को आसानी से जोड़ना है।\n";
const requiredRules = [
  "**Cloudflare:**",
  "**Google Play Billing**",
  "**Google Pay**",
  "**Reuse, कोई बेकार duplication नहीं:**",
  "**Customer-to-Worker**",
  "backend verification",
];
const ignore = new Set([".git", "node_modules", ".gradle", ".wrangler", "build", "dist", "out"]);
async function findWrittenNotes(path) {
  const found = [];
  for (const item of await readdir(path, { withFileTypes: true })) {
    if (ignore.has(item.name)) continue;
    const absolute = join(path, item.name);
    if (item.isDirectory()) found.push(...await findWrittenNotes(absolute));
    else if (item.isFile() && /\.(?:md|mdx|txt)$/i.test(item.name))
      found.push(relative(root, absolute).replaceAll("\\", "/"));
  }
  return found;
}
const markdown = (await findWrittenNotes(root)).sort();
assert.deepEqual(markdown, ["README.md"], "Obsolete JODLO notes/instructions must not be restored");
const guide = await readFile(join(root, "README.md"), "utf8");
assert.ok(guide.startsWith(mission), "Founder mission must be the first line");
for (const rule of requiredRules)
  assert.ok(guide.includes(rule), "Founder directive missing from JODLO notes: " + rule);
process.stdout.write("JODLO mission-only written notes verified.\n");
