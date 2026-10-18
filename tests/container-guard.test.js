import css, { container, group, guard, keyframes, media, rule } from "../src/js/uicss.js";

describe("container guard", () => {
	test("scopes direct, grouped, and nested container rules", () => {
		const query = "card (width > 30rem)";
		const value = container(query, rule(".item", { color: "red" }));
		const expected = `@container ${query}{.ui .item{color:red;}}`;
		expect([...css.compact(guard(value, ".ui"))].join("")).toBe(expected);
		expect([...css.compact(guard(group(value), ".ui"))].join("")).toBe(expected);
		expect([...css.compact(guard(media("screen", value), ".ui"))].join(""))
			.toBe(`@media screen{${expected}}`);
	});

	test("leaves keyframes untouched inside a container", () => {
		const animation = keyframes("fade", { from: { opacity: 0 }, to: { opacity: 1 } });
		const value = container("(width > 30rem)", animation);
		expect([...css.compact(guard(value, ".ui"))].join(""))
			.toBe([...css.compact(value)].join(""));
	});
});
