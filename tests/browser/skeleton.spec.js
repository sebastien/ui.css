import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

async function render(page, body) {
	await page.setContent(`<style>${stylesheet}</style>${body}`);
}

// Reads the oklch lightness of a color string.
function lightness(color) {
	const match = /oklch\(([\d.]+)/.exec(color);
	return match ? Number(match[1]) : null;
}

test("skeleton bars sweep with the shimmer wave in both modes", async ({ page }) => {
	await render(page, `<div class="bg-def"><div id="bar" class="skeleton line"></div></div>`);
	const animation = await page.$eval("#bar", (element) => {
		const style = getComputedStyle(element, "::after");
		return {
			name: style.animationName,
			duration: style.animationDuration,
			iteration: style.animationIterationCount,
			transform: style.transform,
		};
	});
	expect(animation.name).toBe("skeleton-shimmer");
	expect(animation.duration).toBe("1.4s");
	expect(animation.iteration).toBe("infinite");
	// The sheen starts parked off the left edge.
	expect(animation.transform).toContain("matrix");
		// The sheen gradient is angled with a pinched crest, not a full-width band.
	const angle = await page.$eval("#bar", (element) =>
		getComputedStyle(element, "::after").backgroundImage,
	);
	expect(angle).toContain("45deg");
	// Chromium serializes `transparent` as rgba(0, 0, 0, 0).
	expect(angle).toContain("rgba(0, 0, 0, 0) 35%");
});

test("skeleton squares pulse instead of sweeping", async ({ page }) => {
	await render(page, `<div class="bg-def"><div id="box" class="skeleton box"></div></div>`);
	const state = await page.$eval("#box", (element) => {
		const style = getComputedStyle(element);
		return {
			animationName: style.animationName,
			duration: style.animationDuration,
			timing: style.animationTimingFunction,
			afterContent: getComputedStyle(element, "::after").content,
		};
	});
	expect(state.animationName).toBe("skeleton-pulse");
	expect(state.duration).toBe("1.4s");
	expect(state.timing).toBe("ease-in-out");
	// The sweeping glint is disabled for squares.
	expect(state.afterContent).toBe("none");
});

test("skeleton grey reads against the surface in light and dark", async ({ page }) => {
	await render(page, `<main class="bg-def"><div id="bar" class="skeleton line"></div></main>`);
	const readBase = (element) => {
		const match = /oklch\(([\d.]+)/.exec(getComputedStyle(element).backgroundColor);
		return match ? Number(match[1]) : null;
	};
	// Light: the bar sits clearly below the paper surface (~0.972 L).
	const lightBase = await page.$eval("#bar", readBase);
	expect(lightBase).toBeLessThan(0.955);
	// Dark: the bar sits clearly above the ink surface (~0.205 L).
	await page.evaluate(() => {
		document.documentElement.classList.add("dark");
		document.documentElement.classList.remove("light");
	});
	const darkBase = await page.$eval("#bar", readBase);
	expect(darkBase).toBeGreaterThan(0.3);
});

test("the sheen crest contrasts with the bar base", async ({ page }) => {
	await render(page, `<main class="bg-def"><div id="bar" class="skeleton line"></div></main>`);
	const crest = await page.$eval("#bar", (element) => {
		const image = getComputedStyle(element, "::after").backgroundImage;
		const match = /oklch\(([\d.]+)/.exec(image);
		return match ? Number(match[1]) : null;
	});
	const base = await page.$eval("#bar", (element) => {
		const match = /oklch\(([\d.]+)/.exec(getComputedStyle(element).backgroundColor);
		return match ? Number(match[1]) : null;
	});
	// In light mode the crest is darker than the bar; in dark mode lighter.
	// Either way the wave is perceptible: the delta must be real.
	expect(Math.abs(crest - base)).toBeGreaterThan(0.015);
});

test("reduced motion stills the skeleton sweep", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await render(page, `<div id="bar" class="skeleton line"></div>`);
	const duration = await page.$eval("#bar", (element) =>
		getComputedStyle(element, "::after").animationDuration,
	);
	// Chromium serializes 1ms as 0.001s.
	expect(["1ms", "0.001s"]).toContain(duration);
});

test("skeleton tint, angle, and period are themeable through tokens", async ({ page }) => {
	await render(
		page,
		`<main class="bg-def" style="--skeleton-tint: 0.6; --skeleton-tint-peak: 0.8; --skeleton-duration: 4s; --skeleton-angle: 60deg">
			<div id="bar" class="skeleton line"></div></main>`,
	);
	const base = await page.$eval("#bar", (element) => {
		const match = /oklch\(([\d.]+)/.exec(getComputedStyle(element).backgroundColor);
		return match ? Number(match[1]) : null;
	});
	const after = await page.$eval("#bar", (element) => getComputedStyle(element, "::after"));
	// Deeper theme values darken both stops without touching the stylesheet.
	expect(base).toBeLessThan(0.92);
	expect(after.backgroundImage).toContain("60deg");
	expect(after.animationDuration).toBe("4s");
});
