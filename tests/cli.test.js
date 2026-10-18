import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { exports as paths } from "../package.json";

const root = fileURLToPath(new URL("../", import.meta.url));
const cli = (...args) => {
	const result = spawnSync(resolve(root, "bin/uicss"), args, {
		cwd: root,
		encoding: "utf8",
		timeout: 10000,
		maxBuffer: 8 * 1024 * 1024,
	});
	expect(result.error).toBeUndefined();
	return result;
};

describe("CLI", () => {
	test("missing guard arguments fail promptly without stdout", () => {
		for (const args of [["--guard"], ["--guard", ""], ["--guard", "--compact"]]) {
			const result = cli(...args);
			expect(result.status).not.toBe(0);
			expect(result.stdout).toBe("");
			expect(result.stderr).toContain("--guard requires a selector");
		}
	});

	test("documentation failures return nonzero and diagnostics only on stderr", () => {
		const result = cli("--doc", "missing-module.js");
		expect(result.status).not.toBe(0);
		expect(result.stdout).toBe("");
		expect(result.stderr).toContain("Could not process: missing-module.js");
	});

	test("relative and absolute module paths produce the same CSS and docs", () => {
		const relative = "./src/css/text.js";
		const absolute = resolve(root, relative);
		const css = cli(relative);
		const absoluteCSS = cli(absolute);
		expect(css.status).toBe(0);
		expect(absoluteCSS.status).toBe(0);
		expect(absoluteCSS.stderr).toBe("");
		expect(absoluteCSS.stdout).toBe(css.stdout);
		expect(css.stdout).toContain(".h1");
		for (const path of [relative, absolute]) {
			const doc = cli("--doc", path);
			expect(doc.status).toBe(0);
			expect(doc.stderr).toBe("");
			expect(Array.isArray(JSON.parse(doc.stdout)[path])).toBe(true);
		}
	});

	test("multiple paths use valid, unique layer names without losing modules", () => {
		const result = cli("./src/css/text.js", "./src/css/style.js", resolve(root, "src/css/text.js"));
		expect(result.status).toBe(0);
		expect(result.stderr).toBe("");
		expect(result.stdout).toContain("@layer module_1_text");
		expect(result.stdout).toContain("@layer module_2_style");
		expect(result.stdout).toContain("@layer module_3_text");
		expect(result.stdout).toContain(".p-3");
		expect(result.stdout.split(".h1").length).toBeGreaterThan(2);
	});
});

test("every public package subpath resolves and imports", async () => {
	for (const path of Object.keys(paths)) {
		const module = await import(`ui.css/${path.slice(2)}`);
		expect(module.default).toBeDefined();
	}
});
