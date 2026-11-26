import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { installContrast } from "./support/contrast.js";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

// `transition: none` keeps computed styles final the moment a state flips.
async function render(page, body) {
	await page.setContent(`<style>${stylesheet}</style><style>* { transition: none !important }</style>${body}`);
}

const height = (page, selector) =>
	page.$eval(selector, (element) => Math.round(element.getBoundingClientRect().height * 10) / 10);

test("single-line controls share one row height, bordered or not", async ({ page }) => {
	await render(
		page,
		`<button id="button">Button</button>
		<button id="outline" class="outline">Outline</button>
		<button id="primary" class="primary">Primary</button>
		<input id="input" class="input" value="x" />
		<select id="select"><option>One</option></select>
		<span id="composite" class="input"><span class="unit">$</span><input value="1" /><span class="unit">USD</span></span>
		<input id="expandable" class="input expandable" type="search" value="q" />
		<input id="file" type="file" />
		<input id="file-primary" class="primary" type="file" />`,
	);
	for (const id of ["button", "outline", "primary", "input", "select", "composite", "expandable", "file", "file-primary"]) {
		expect(await height(page, `#${id}`), id).toBe(36);
	}
});

test("compact single-line controls share the compact height", async ({ page }) => {
	await render(
		page,
		`<button id="button" class="compact">B</button>
		<button id="outline" class="outline compact">O</button>
		<input id="input" class="input compact" value="x" />
		<input id="file" class="compact" type="file" />`,
	);
	for (const id of ["button", "outline", "input", "file"]) {
		expect(await height(page, `#${id}`), id).toBe(32);
	}
});

test("a mouse click leaves no ring but keyboard focus rings the button with an offset", async ({ page }) => {
	await render(page, `<button id="b" class="primary">Go</button>`);
	await page.click("#b");
	expect(await page.$eval("#b", (b) => getComputedStyle(b).outlineWidth)).toBe("0px");
	// A fresh document: after blur() the navigation start point sits on the
	// button, so Tab would leave the page instead of landing on it.
	await render(page, `<button id="b" class="primary">Go</button>`);
	await page.keyboard.press("Tab");
	const ring = await page.$eval("#b", (b) => {
		const style = getComputedStyle(b);
		return { width: style.outlineWidth, offset: style.outlineOffset };
	});
	expect(ring).toEqual({ width: "2px", offset: "2px" });
});

for (const mode of ["light", "dark"]) {
	test(`keyboard rings clear 3:1 for every semantic color in ${mode} mode`, async ({ page }) => {
		const names = ["neutral", "primary", "secondary", "tertiary", "accent", "success", "info", "warning", "danger", "error"];
		await render(
			page,
			`<div class="${mode}" style="background: var(--color-surface); padding: 1em">${names
				.map((name) => `<button class="${name} focus" data-name="${name}">${name}</button>`)
				.join("")}</div>`,
		);
		await installContrast(page);
		const scores = await page.$$eval("button", (buttons) =>
			buttons.map((button) => {
				const { rgba, over, ratio, effectiveBg } = window.__contrast;
				const style = getComputedStyle(button);
				const background = effectiveBg(button.parentElement);
				return [button.dataset.name, ratio(over(rgba(style.outlineColor), background), background)];
			}),
		);
		for (const [name, score] of scores) {
			expect(score, `${name} ring in ${mode}`).toBeGreaterThanOrEqual(2.95);
		}
	});
}

test("an open popover keeps its keyboard-focused trigger's ring and radii", async ({ page }) => {
	await render(
		page,
		`<div style="padding: 40px">
			<button id="t" popovertarget="m" class="outline">Options</button>
			<menu id="m" class="popover" popover><button role="menuitem">One</button></menu>
		</div>`,
	);
	const closedRadius = await page.$eval("#t", (trigger) => getComputedStyle(trigger).borderRadius);
	await page.keyboard.press("Tab");
	await expect(page.locator("#t")).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page.locator("#m")).toBeVisible();
	const state = await page.evaluate(() => {
		const trigger = getComputedStyle(document.getElementById("t"));
		const surface = getComputedStyle(document.getElementById("m"), "::before");
		return {
			ring: trigger.outlineWidth,
			triggerRadius: trigger.borderRadius,
			surfaceRadius: surface.borderRadius,
		};
	});
	expect(state.ring).toBe("2px");
	expect(state.triggerRadius).toBe(closedRadius);
	// Below the trigger, left edges aligned: only top-left is square.
	expect(state.surfaceRadius.split(" ")[0]).toBe("0px");
});

test("an open select keeps its keyboard focus halo", async ({ page }) => {
	await render(page, `<select id="s"><option>One</option><option>Two</option></select>`);
	await page.keyboard.press("Tab");
	await expect(page.locator("#s")).toBeFocused();
	await page.keyboard.press("Space");
	expect(await page.$eval("#s", (select) => select.matches(":open"))).toBe(true);
	expect(await page.$eval("#s", (select) => getComputedStyle(select).outlineWidth)).toBe("3px");
});

test("composite textarea and input share the keyboard focus halo", async ({ page }) => {
	await render(page, `<span class="input"><input></span><span class="textarea"><textarea></textarea></span>`);
	const halo = (selector) => page.$eval(selector, (element) => {
		const style = getComputedStyle(element);
		return [style.outlineWidth, style.outlineColor, style.outlineOffset];
	});
	await page.keyboard.press("Tab");
	await expect(page.locator(".input > input")).toBeFocused();
	const inputHalo = await halo(".input");
	expect(inputHalo[0]).toBe("3px");
	expect(await halo(".input > input")).toEqual(["0px", expect.any(String), "0px"]);
	await page.keyboard.press("Tab");
	await expect(page.locator(".textarea > textarea")).toBeFocused();
	expect(await halo(".textarea")).toEqual(inputHalo);
	expect(await halo(".textarea > textarea")).toEqual(["0px", expect.any(String), "0px"]);
});

test("a popover that flips above squares its bottom-left corner instead", async ({ page }) => {
	await render(
		page,
		`<button id="t" popovertarget="m" style="position: fixed; left: 40px; bottom: 8px">Options</button>
		<menu id="m" class="popover" popover><button role="menuitem">One</button><button role="menuitem">Two</button></menu>`,
	);
	const closedRadius = await page.$eval("#t", (trigger) => getComputedStyle(trigger).borderRadius);
	await page.click("#t");
	await expect(page.locator("#m")).toBeVisible();
	expect(await page.$eval("#t", (trigger) => getComputedStyle(trigger).borderRadius)).toBe(closedRadius);
	const radius = await page.$eval("#m", (menu) => getComputedStyle(menu, "::before").borderRadius);
	const corners = radius.split(" ");
	// tl tr br bl: flip-block squares the bottom-left corner.
	expect(corners.length).toBe(4);
	expect(corners[3]).toBe("0px");
	expect(corners[0]).not.toBe("0px");
});

test("modal dialogs center in the viewport", async ({ page }) => {
	await render(page, `<dialog id="d"><form method="dialog"><p>Hello</p></form></dialog>`);
	await page.$eval("#d", (dialog) => dialog.showModal());
	const { center, viewport } = await page.$eval("#d", (dialog) => {
		const rect = dialog.getBoundingClientRect();
		return {
			center: [rect.left + rect.width / 2, rect.top + rect.height / 2],
			viewport: [innerWidth / 2, innerHeight / 2],
		};
	});
	expect(Math.abs(center[0] - viewport[0])).toBeLessThan(1);
	expect(Math.abs(center[1] - viewport[1])).toBeLessThan(1);
});

test("a segmented toggle track does not repaint when an option has focus", async ({ page }) => {
	await render(
		page,
		`<div id="t" class="selector toggle"><button type="button" aria-pressed="true">A</button><button type="button" aria-pressed="false">B</button></div>`,
	);
	const track = () =>
		page.$eval("#t", (element) => {
			const style = getComputedStyle(element);
			return [style.backgroundColor, style.borderColor];
		});
	const rest = await track();
	await page.keyboard.press("Tab");
	expect(await page.evaluate(() => document.activeElement.textContent)).toBe("A");
	expect(await track()).toEqual(rest);
});

test("regular alerts have a background wash and .ghost alerts are outlined", async ({ page }) => {
	await render(
		page,
		`<div id="plain" class="alert">x</div><div id="success" class="alert success">x</div>
		<div id="ghost" class="alert ghost">x</div><div id="ghost-danger" class="alert ghost danger">x</div>`,
	);
	const read = (id) =>
		page.$eval(id, (element) => {
			const style = getComputedStyle(element);
			return {
				border: style.borderTopColor,
				background: style.backgroundColor,
				height: Math.round(element.getBoundingClientRect().height),
			};
		});
	const clear = /rgba\(0, 0, 0, 0\)|\/ 0\)$/;
	for (const id of ["#plain", "#success"]) {
		const regular = await read(id);
		expect(regular.background, id).not.toMatch(clear);
		expect(regular.border, id).toMatch(clear);
	}
	for (const id of ["#ghost", "#ghost-danger"]) {
		const ghost = await read(id);
		expect(ghost.background, id).toMatch(clear);
		expect(ghost.border, id).not.toMatch(clear);
	}
	// A transparent edge keeps filled and outlined alerts the same size.
	expect((await read("#plain")).height).toBe((await read("#ghost")).height);
});

test("invalid fields show the error color on the edge and a soft halo on focus", async ({ page }) => {
	await render(page, `<input id="f" class="input" aria-invalid="true" value="x" />`);
	await page.keyboard.press("Tab");
	const state = await page.$eval("#f", (input) => {
		const style = getComputedStyle(input);
		return { border: style.borderTopColor, ring: style.outlineColor, width: style.outlineWidth };
	});
	expect(state.border).toBe("rgb(220, 38, 38)");
	expect(state.width).toBe("3px");
	// The halo is the same hue at partial alpha.
	expect(state.ring).toMatch(/0\.35\)$/);
});

test("cards, dialogs and meters use the tightened defaults", async ({ page }) => {
	await render(
		page,
		`<div id="card" class="card">x</div><meter id="m" value="0.5"></meter>`,
	);
	expect(await page.$eval("#card", (card) => getComputedStyle(card).padding)).toBe("20px");
	// The meter paints its own track so the full length reads.
	const track = await page.$eval("#m", (meter) => getComputedStyle(meter).backgroundColor);
	expect(track).not.toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
});

test("divider handles keep the same thickness in both orientations", async ({ page }) => {
	await render(
		page,
		`<div style="display: flex; height: 100px; width: 100px">
			<div id="v" class="divider" role="separator"><div class="handle"></div></div>
		</div>
		<div style="display: flex; flex-direction: column; height: 100px; width: 100px">
			<div id="h" class="divider horizontal" role="separator"><div class="handle"></div></div>
		</div>`,
	);
	const size = (id) =>
		page.$eval(`#${id} > .handle`, (handle) => {
			const rect = handle.getBoundingClientRect();
			return [Math.round(rect.width), Math.round(rect.height)];
		});
	const vertical = await size("v");
	const horizontal = await size("h");
	// Thickness is the short side: width when vertical, height when horizontal.
	expect(vertical[0]).toBe(horizontal[1]);
	expect(vertical[1]).toBe(horizontal[0]);
	expect(vertical[0]).toBeGreaterThan(1);
});

test("a tag input draws one focus outline, on the container", async ({ page }) => {
	await render(
		page,
		`<div id="t" class="tags"><span class="tag">a<button aria-label="Remove a">×</button></span><input id="i" aria-label="Add" /></div>`,
	);
	await page.focus("#i");
	const state = await page.evaluate(() => {
		const box = getComputedStyle(document.getElementById("t"));
		const input = getComputedStyle(document.getElementById("i"));
		return {
			boxOutline: box.outlineWidth,
			inputOutline: input.outlineWidth,
			inputBorder: input.borderTopWidth,
			height: Math.round(document.getElementById("t").getBoundingClientRect().height),
		};
	});
	expect(state).toEqual({ boxOutline: "3px", inputOutline: "0px", inputBorder: "0px", height: 36 });
});

test("a composer rings as one field, and its text grows from one line to its cap", async ({ page }) => {
	await render(
		page,
		`<form id="c" class="composer" style="width: 320px">
			<textarea id="t" rows="1" aria-label="Message"></textarea>
			<footer id="f"><span id="chip" class="tag">Context</span><button id="send" class="primary icon compact" aria-label="Send">↑</button></footer>
		</form>
		<form id="r" class="composer row" style="width: 320px">
			<input id="ri" aria-label="Reply" /><button id="rs" class="primary icon compact" aria-label="Send">↑</button>
		</form>`,
	);
	// `.row` turns the composer into a one-line reply, its send action beside the text.
	const reply = await page.evaluate(() => {
		const box = (id) => document.getElementById(id).getBoundingClientRect();
		return { beside: box("rs").left >= box("ri").right, sameRow: Math.abs(box("rs").top + box("rs").height / 2 - (box("ri").top + box("ri").height / 2)) < 1 };
	});
	expect(reply).toEqual({ beside: true, sameRow: true });
	await page.focus("#t");
	const measure = () =>
		page.evaluate(() => {
			const box = (id) => document.getElementById(id).getBoundingClientRect();
			const style = (id) => getComputedStyle(document.getElementById(id));
			const text = style("t");
			return {
				boxOutline: style("c").outlineWidth,
				textOutline: text.outlineWidth,
				textBorder: text.borderTopWidth,
				wrap: text.whiteSpace,
				lines: Math.round(box("t").height / Number.parseFloat(text.lineHeight)),
				cap: Math.round(Number.parseFloat(text.maxHeight) / Number.parseFloat(text.lineHeight)),
				sendAtEnd: Math.round(box("f").right - box("send").right),
				chipSides: style("chip").paddingInlineStart === style("chip").paddingInlineEnd,
			};
		});
	const empty = await measure();
	expect(empty).toEqual({ boxOutline: "3px", textOutline: "0px", textBorder: "0px", wrap: "pre-wrap", lines: 1, cap: empty.cap, sendAtEnd: 0, chipSides: true });
	await page.fill("#t", "A long message that wraps onto several lines of the composer. ".repeat(3));
	expect((await measure()).lines).toBeGreaterThan(1);
	await page.fill("#t", "A line\n".repeat(40));
	expect((await measure()).lines).toBe(empty.cap);
});
