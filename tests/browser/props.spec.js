import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

// A property grid with two categories, an expandable property, and the main
// editor kinds: text, read-only, checkbox (a `div` row), number, select.
const GRID = `
	<div class="small" style="width: 320px">
		<div id="grid" class="props">
			<details open>
				<summary id="band">Identity</summary>
				<label id="name-row"><span id="name">(Name)</span><input id="name-input" value="email"></label>
				<label><span>ID</span><input id="readonly" value="fld_8c21e4" readonly></label>
				<div><span>Required</span><input id="flag" type="checkbox" checked aria-label="Required"></div>
				<label id="hidden-row" hidden><span>Hidden</span><input value="filtered out"></label>
			</details>
			<details open>
				<summary>Validation</summary>
				<details open>
					<summary id="nested"><span id="nested-name">Length</span><span>5, 254</span></summary>
					<label><span id="child-name">Minimum</span><input id="child" type="number" value="5"></label>
				</details>
				<label><span>Format</span><select id="select"><option>Lowercase</option></select></label>
			</details>
		</div>
		<input id="field" class="compact" value="Field">
	</div>`;

const TRANSPARENT = /rgba\(0, 0, 0, 0\)|\/ 0\)$/;

test("property grid rows share the compact row and align across categories", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>${GRID}`);

	const layout = await page.evaluate(() => {
		const box = (id) => document.getElementById(id).getBoundingClientRect();
		// Where an element's own text starts (pseudo-element chevrons excluded).
		const text = (id) => {
			const range = document.createRange();
			range.selectNodeContents(document.getElementById(id));
			return range.getBoundingClientRect().left;
		};
		return {
			row: box("name-row").height,
			field: box("field").height,
			values: ["name-input", "select", "child"].map((id) => box(id).left),
			band: text("band"),
			name: text("name"),
			nested: text("nested-name"),
			child: text("child-name"),
			flag: box("flag").width,
			hidden: getComputedStyle(document.getElementById("hidden-row")).display,
		};
	});

	expect(layout.row).toBeCloseTo(layout.field, 1);
	// One value column for every row, at any depth.
	expect(layout.values[1]).toBeCloseTo(layout.values[0], 1);
	expect(layout.values[2]).toBeCloseTo(layout.values[0], 1);
	// Band, property and expandable-property names start together; parts indent.
	expect(layout.band).toBeCloseTo(layout.name, 0);
	expect(layout.nested).toBeCloseTo(layout.name, 0);
	expect(layout.child).toBeGreaterThan(layout.name + 8);
	// A checkbox keeps its size instead of filling the cell.
	expect(layout.flag).toBeLessThan(24);
	// `hidden` (search filters) beats the row display.
	expect(layout.hidden).toBe("none");
});

test("property grid editors are chromeless, with an inset ring and a selected row", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>${GRID}`);
	await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });

	const read = () =>
		page.evaluate(() => {
			const style = (id) => getComputedStyle(document.getElementById(id));
			return {
				border: style("name-input").borderTopWidth,
				background: style("name-input").backgroundColor,
				shadow: style("name-input").boxShadow,
				selectBorder: style("select").borderTopWidth,
				valueColor: style("name-input").color,
				readonlyColor: style("readonly").color,
				ring: `${style("name-input").outlineWidth} ${style("name-input").outlineOffset}`,
				nameCell: style("name").backgroundColor,
			};
		});

	const rest = await read();
	expect(rest.border).toBe("0px");
	expect(rest.background).toMatch(TRANSPARENT);
	expect(rest.shadow).toBe("none");
	expect(rest.selectBorder).toBe("0px");
	expect(rest.readonlyColor).not.toBe(rest.valueColor);
	expect(rest.nameCell).toMatch(TRANSPARENT);

	await page.focus("#readonly");
	await page.keyboard.press("Shift+Tab");
	const focused = await read();
	expect(focused.ring).toBe("2px -2px");
	expect(focused.background).toMatch(TRANSPARENT);
	expect(focused.nameCell).not.toMatch(TRANSPARENT);
});
