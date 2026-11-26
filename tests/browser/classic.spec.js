import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

// The theme on a subtree (not <html>), a nested dark area, and a control
// outside the theme for comparison.
const PAGE = `
	<div class="ui-classic">
		<button id="btn" type="button">Cancel</button>
		<button id="ok" class="primary" type="button">OK</button>
		<button id="pressed" class="active" type="button">Pressed</button>
		<button id="off" type="button" disabled>Off</button>
		<input id="check" type="checkbox" checked aria-label="Check">
		<input id="radio" type="radio" checked aria-label="Radio">
		<article id="card" class="card success"><header><h3 id="title">Title</h3></header><p>Body</p></article>
		<article id="sized" class="card"><header class="stack"><h4 id="sized-title" class="h4 m-0">Sized title</h4><p>Description</p></header></article>
		<menu class="menu"><button id="row" class="active" type="button">Row</button></menu>
		<progress id="bar" value="40" max="100"></progress>
		<progress id="pole"></progress>
		<div class="dark">
			<button id="dark-btn" type="button">Dark</button>
			<button id="dark-pressed" class="active" type="button">Pressed</button>
		</div>
	</div>
	<button id="outside" class="primary" type="button">Outside</button>`;

const INK = "rgb(0, 0, 0)";
const PAPER = "rgb(255, 255, 255)";
// Colors painted through color-mix() compute to color(srgb r g b [/ a]):
// normalize them to rgb() (opaque) so both spellings compare equal.
const COLOR = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/;
const rgb = (value) => {
	const m = value.match(COLOR);
	if (!m || (m[4] !== undefined && Number(m[4]) < 1)) return value;
	return `rgb(${m.slice(1, 4).map((v) => Math.round(Number(v) * 255)).join(", ")})`;
};

test.beforeEach(async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>${PAGE}`);
	await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
});

const read = async (page, id, pseudo) => {
	const s = await page.evaluate(
		([id, pseudo]) => {
			const s = getComputedStyle(document.getElementById(id), pseudo);
			return {
				background: s.backgroundColor,
				image: s.backgroundImage,
				border: s.borderTopColor,
				borderWidth: s.borderTopWidth,
				radius: s.borderTopLeftRadius,
				color: s.color,
				shadow: s.boxShadow,
				opacity: s.opacity,
				mask: s.maskImage,
				font: s.fontFamily,
			};
		},
		[id, pseudo],
	);
	return { ...s, background: rgb(s.background), border: rgb(s.border), color: rgb(s.color) };
};

test("push buttons are paper in a 1px ink frame and invert while pressed", async ({ page }) => {
	const btn = await read(page, "btn");
	expect([btn.background, btn.border, btn.borderWidth, btn.color]).toEqual([PAPER, INK, "1px", INK]);
	expect(btn.font).toMatch(/^"?ChicagoFLF"?, "?Chicago"?,/);
	const pressed = await read(page, "pressed");
	expect([pressed.background, pressed.color]).toEqual([INK, PAPER]);
	// The default button keeps its paper fill inside a 3px ring.
	const ok = await read(page, "ok");
	expect(ok.background).toBe(PAPER);
	expect(ok.shadow).toContain(`${INK} 0px 0px 0px 4px`);
	// Outside the theme, the regular skin is untouched.
	expect((await read(page, "outside")).background).not.toBe(PAPER);
});

test("check boxes draw a cross, radios a dot, and disabled controls are dithered", async ({ page }) => {
	const check = await read(page, "check");
	expect([check.background, check.border]).toEqual([PAPER, INK]);
	expect(check.image).toContain("linear-gradient");
	const radio = await read(page, "radio");
	expect([radio.background, radio.border]).toEqual([PAPER, INK]);
	expect((await read(page, "radio", "::before")).background).toBe(INK);
	const off = await read(page, "off");
	expect(off.opacity).toBe("1");
	expect(off.mask).toContain("repeating-conic-gradient");
});

test("cards are square paper windows with a hard shadow and a striped title bar", async ({ page }) => {
	const card = await read(page, "card");
	expect([card.background, card.border, card.radius]).toEqual([PAPER, INK, "0px"]);
	expect(card.shadow).toBe(`${INK} 1px 1px 0px 0px`);
	expect((await read(page, "title", "::before")).image).toContain("repeating-linear-gradient");
});

test("the interface keeps the library's type sizes on crisp rows, with title bars across the window", async ({ page }) => {
	const geometry = await page.evaluate(() => {
		const box = (id) => document.getElementById(id).getBoundingClientRect();
		// The bar spans the window inside its 1px frame.
		const inset = (cardId, titleId) => {
			const card = box(cardId);
			const title = box(titleId);
			return [title.left - card.left, card.right - title.right, title.top - card.top];
		};
		return {
			button: [box("btn").height, getComputedStyle(document.getElementById("btn")).fontSize],
			check: box("check").height,
			inset: inset("card", "title"),
			// A title with its own size utility still meets the edges.
			sized: [...inset("sized", "sized-title"), getComputedStyle(document.getElementById("sized-title")).fontSize],
		};
	});
	expect(geometry.button).toEqual([32, "14px"]);
	expect(geometry.check).toBe(16);
	expect(geometry.inset).toEqual([1, 1, 1]);
	expect(geometry.sized).toEqual([1, 1, 1, "14px"]);
});

test("progress bars are 12px frames around an ink bar, a barber pole without a value", async ({ page }) => {
	const read = await page.evaluate(() => {
		const style = (id) => getComputedStyle(document.getElementById(id));
		return {
			height: document.getElementById("bar").getBoundingClientRect().height,
			frame: [style("bar").borderTopWidth, style("bar").paddingTop],
			pole: [style("pole").backgroundImage, style("pole").animationName],
		};
	});
	expect(read.height).toBe(12);
	expect(read.frame).toEqual(["1px", "1px"]);
	expect(read.pole[0]).toContain("linear-gradient");
	expect(read.pole[1]).toBe("classic-barber");
});

test("active menu rows invert", async ({ page }) => {
	const row = await read(page, "row");
	expect([row.background, row.color]).toEqual([INK, PAPER]);
});

test("a dark area inside the theme is inverse video", async ({ page }) => {
	const btn = await read(page, "dark-btn");
	expect([btn.background, btn.border, btn.color]).toEqual([INK, PAPER, PAPER]);
	const pressed = await read(page, "dark-pressed");
	expect([pressed.background, pressed.color]).toEqual([PAPER, INK]);
});
