// ----------------------------------------------------------------------------
//
// UTILITIES
//
// ----------------------------------------------------------------------------

function list(value) {
	return value === null || value === undefined
		? []
		: Array.isArray(value)
			? value
			: [value];
}

// Function: kebab
// Normalizes a name to kebab-case for CSS keys and variables.
const kebab = (str) =>
	str === undefined || str === null
		? ""
		: str
				// Look for any lowercase letter followed by an uppercase letter
				.replaceAll("_", "-")
				.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
				// Convert the entire string to lowercase
				.toLowerCase();

// Function: times
// Builds an array by calling a mapper function n times.
const times = (n, f) => {
	const r = new Array(n);
	for (let i = 0; i < n; i++) {
		r[i] = f ? f(i) : i;
	}
	return r;
};

// Function: percent
// Formats a decimal number as a rounded percentage string.
const percent = (v) =>
	typeof v === "number" ? `${Math.round(v * 10000) / 100}%` : `${v}`;

// Function: properties
// Flattens nested property objects into `[key, value]` CSS pairs.
function* properties(value, k) {
	if (value === null || value === undefined) {
		return;
	}
	if (Object.getPrototypeOf(value) === Object.prototype) {
		for (const kk in value) {
			for (const v of properties(
				value[kk],
				k ? `${kebab(k)}-${kebab(kk)}` : kebab(kk),
			)) {
				yield v;
			}
		}
	} else {
		yield k ? [k, value] : [null, value];
	}
}

// Function: classes
// Prefixes each class name with a `.` selector marker.
const classes = (...values) => values.map((_) => `.${_}`);

// Function: where
// Wraps an array of selectors in a `:where(...)` pseudo-class.
const where = (...sel) => `:where(${sel.flat().join(", ")})`;

// Constant: motionOrigin
// Shared `transform-origin` resolution for motion rules. Reads the
// `--motion-origin-{x,y}` channels set by `.origin-*` and keeps an unset axis
// at `center`. Motion rules live above the `.origin-*` utilities in the layer
// order, so this resolution wins over their shorthand.
const motionOrigin =
	"var(--motion-origin-x, center) var(--motion-origin-y, center)";

// Function: cross
// Builds the cartesian product of selector fragments.
const cross = (...sets) =>
	sets.reduce((r, v) =>
		r
			? (Array.isArray(r) ? r : [r]).flatMap((_) =>
					(Array.isArray(v) ? v : [v]).map((w) => `${_}${w}`),
				)
			: Array.isArray(v)
				? v
				: [v],
	);

// ----------------------------------------------------------------------------
//
// COLOR UTILITIES
//
// ----------------------------------------------------------------------------

// Function: blend
// Mixes two colors in oklab space with optional transparency.
const blend = (color, other, percentage = 0.5, opacity = undefined) => {
	const r = `color-mix(in oklab, ${color}, ${other} ${percent(percentage)})`;
	return opacity !== undefined && opacity !== null
		? `color-mix(in oklab,${r}, transparent ${percent(1 - opacity)})`
		: r;
};

// Function: contrast
// Returns a CSS contrast-color expression for a background color.
const contrast = (color) => {
	// CSS contrast-color() selects white or black automatically based on background luminance
	return `contrast-color(${color})`;
};

// Function: blended
// Builds one or more CSS variables from a blended color recipe.
const blended = (name, color, other, percentage = 0.5, opacity = undefined) => {
	const base = blend(color, other, percentage);
	name = name.replaceAll("_", "-");
	const temp = `${name.startsWith("--") ? "" : "--"}${name}-base`;
	return opacity !== undefined && opacity !== null
		? {
				[temp]: base,
				[name]: blend(color, other, percentage, opacity),
			}
		: {
				[name]: base,
			};
};

// ----------------------------------------------------------------------------
//
// CONSTANTS
//
// ----------------------------------------------------------------------------

// Constant: sizes
// Ordered size scale labels used by spacing and sizing utilities.
const sizes = [
	"no", // 0
	"xxs", // 1
	"xs", // 2
	"s", // 3
	"m", // 4
	"l", // 5
	"xl", // 6
	"xxl", // 7
	"xxxl", // 8
	"xxxxl", // 9
	"xxxxxl", // 10
];

// Constant: sizenames
// Named aliases that map semantic size names to scale indexes.
const sizenames = {
	smallest: 0, //"xxs",
	smaller: 1, //"xs",
	small: 2, //"s",
	medium: 3, //"m",
	large: 4, //"l",
	larger: 5, // "xl",
	largest: 6, //"xxl",
};

// Constant: sides
// Short side aliases expanded to full CSS side names.
const sides = { l: "left", t: "top", r: "right", b: "bottom" };

// Constant: percentages
// Common percentage steps used by utility builders.
const percentages = [5, 10, 15, 20, 25, 33, 50, 66, 75, 80, 90, 100];

// ----------------------------------------------------------------------------
//
// SCOPE
//
// ----------------------------------------------------------------------------

// --
// Scope defines variables, and allows to keep track of them.
// Class: Scope
// Tracks nested CSS variable scopes and lazily creates child scopes.
class Scope {
	// NOTE: It is a bit awkward
	static get(target, property) {
		if (
			typeof property === "string" &&
			property !== "_name" &&
			property !== "get" &&
			property !== "inherit" &&
			property !== "walk" &&
			property !== "or"
		) {
			if (target[property] === undefined) {
				target[property] = scope(property, target);
			}
			return target[property];
		}
		return target[property];
	}
	static set(target, property, value) {
		// TODO: We should have the vars in a map instead
		target[property] = value;
		return true;
	}
	constructor(name, parent) {
		this._name = parent?._name ? `${parent._name}-${kebab(name)}` : kebab(name);
		// TODO: This should define properties
	}
	*walk() {
		for (const k in this) {
			if (typeof k === "string" && k !== "_name") {
				if (this[k] instanceof Scope) {
					for (const _ of this[k].walk()) {
						yield _;
					}
				} else {
					yield this._name;
				}
			}
		}
	}
	get(path) {
		const segments = Array.isArray(path) ? path : `${path}`.split(".");
		let current = this;
		for (const segment of segments) {
			if (!segment) {
				continue;
			}
			current = current[segment];
		}
		return current;
	}
	inherit(property, groups, ...fallbacks) {
		const paths = Array.isArray(groups) ? groups : [groups];
		const [head, ...tail] = paths.map((group) => this.get(group).get(property));
		return head.or(...tail, ...fallbacks);
	}
	// get percent() {
	// 	return `calc(100% * var(--${this._name}))`;
	// }
	toString() {
		return `var(--${this._name})`;
	}
	or(...fallbacks) {
		if (fallbacks.length === 0) {
			return `var(--${this._name})`;
		}

		const format = (fallback) => {
			return fallback instanceof Scope
				? `var(--${fallback._name})`
				: `${fallback}`;
		};

		let fallback = format(fallbacks[fallbacks.length - 1]);
		for (let i = fallbacks.length - 2; i >= 0; i--) {
			if (fallbacks[i] instanceof Scope) {
				fallback = `var(--${fallbacks[i]._name}, ${fallback})`;
			} else {
				fallback = format(fallbacks[i]);
			}
		}

		return `var(--${this._name}, ${fallback})`;
	}
}

// Function: scope
// Wraps a scope instance in a proxy that autovivifies nested paths.
const scope = (name, parent) =>
	new Proxy(name instanceof Scope ? name : new Scope(name, parent), Scope);

// Constant: Vars
// Root scope object used as the source of CSS variable trees.
const Vars = new Scope();

// Constant: vars
// Proxied root scope for ergonomic variable access.
const vars = scope(Vars);

// Constant: root
// Selector token representing the stylesheet host root.
const root = ":root";

// ----------------------------------------------------------------------------
//
// SELECTORS
//
// ----------------------------------------------------------------------------

// Function: pseudo
// Appends a pseudo-selector to each selector in a flat list.
const pseudo = (type, ...selectors) => {
	let res = [];
	for (const s of selectors) {
		if (Array.isArray(s)) {
			res = res.concat(pseudo(type, ...s));
		} else {
			res.push(`${s}:${type}`);
		}
	}
	return res;
};

// Constant: on
// Dynamic pseudo-selector helpers (for example `on.hover(".btn")`).
const on = new Proxy(
	{},
	{
		get: (target, property) => {
			if (typeof property === "string") {
				if (target[property] === undefined) {
					target[property] = (...sel) => pseudo(property, ...sel);
				}
				return target[property];
			}
			return target[property];
		},
	},
);

// Function: mods
// Expands class modifiers into complete selector combinations.
const mods = (classes, ...modifiers) =>
	modifiers
		.flatMap((_) => {
			switch (_) {
				case "disabled":
					return ["[disabled]", ".disabled"];
				case "checked":
					return [":checked", ".checked"];
				case "indeterminate":
					return [":indeterminate", ".indeterminate"];
				case "hover":
				case "active":
					return [`:${_}`, `.${_}`];
				case "focus":
					return [":focus", ":focus-within", ".focus"];
				default:
					return _ ? `.${_}` : "";
			}
		})
		.flatMap((m) => list(classes).map((c) => `${c}${m}`));

// ----------------------------------------------------------------------------
//
// RULES AND GROUPS
//
// ----------------------------------------------------------------------------

// Class: Rule
// Represents a CSS selector block and its declaration properties.
class Rule {
	constructor(selectors, properties) {
		this.selectors = selectors;
		this.properties = properties;
	}
	*lines(compact, depth = 0) {
		if (Object.keys(this.properties).length === 0) {
			return;
		}
		const indent = compact ? "" : "\t".repeat(depth);
		const sel = this.selectors
			? this.selectors.join(compact ? "," : ", ")
			: "*";
		yield compact ? `${sel}{` : `${indent}${sel} {`;
		yield* declarations(this.properties, indent, compact);
		yield `${indent}}`;
	}

	*docs(path) {
		for (const name of this.selectors) {
			yield {
				type: "Rule",
				name,
				path,
				definition: Object.keys(this.properties).reduce((r, k) => {
					r[k] = `${this.properties[k]}`;
					return r;
				}, {}),
			};
		}
	}
}

// Class: NestingRule
// A rule that contains nested child rules emitted with native CSS nesting.
// Children use `&` syntax inside the parent block, avoiding selector repetition.
class NestingRule {
	constructor(selectors, properties, children) {
		this.selectors = selectors;
		this.properties = properties;
		this.children = children || [];
	}
	*lines(compact, depth = 0) {
		const indent = compact ? "" : "\t".repeat(depth);
		const sel = this.selectors
			? this.selectors.join(compact ? "," : ", ")
			: "*";
		yield compact ? `${sel}{` : `${indent}${sel} {`;
		yield* declarations(this.properties, indent, compact);
		yield* render(compact, this.children, depth + 1);
		yield `${indent}}`;
	}
	*docs(path) {
		for (const name of this.selectors) {
			yield {
				type: "NestingRule",
				name,
				path,
				definition: Object.keys(this.properties).reduce((r, k) => {
					r[k] = `${this.properties[k]}`;
					return r;
				}, {}),
			};
		}
		yield* docentries(this.children, path);
	}
}

// Class: AtRule
// Represents a CSS at-rule wrapper such as @media or @keyframes.
class AtRule {
	constructor(name, prelude, contents) {
		this.name = name;
		this.prelude = prelude;
		this.contents = contents || [];
	}
	*lines(compact, depth = 0) {
		const indent = compact ? "" : "\t".repeat(depth);
		const prelude = this.prelude ? ` ${this.prelude}` : "";
		yield compact
			? `@${this.name}${prelude}{`
			: `${indent}@${this.name}${prelude} {`;
		yield* render(compact, this.contents, depth + 1);
		yield `${indent}}`;
	}
	*docs(path) {
		yield {
			type: "AtRule",
			name: `@${this.name}${this.prelude ? ` ${this.prelude}` : ""}`,
			path,
		};
		yield* docentries(this.contents, path);
	}
}

// Function: declarations
// Emits property declarations. An array value repeats the property so a
// fallback can precede a declaration that unsupported browsers drop
// (`color: ink` then `color: contrast-color(...)`).
function* declarations(properties, indent, compact) {
	for (const k in properties) {
		const values = Array.isArray(properties[k])
			? properties[k]
			: [properties[k]];
		for (const v of values) {
			if (v === null || v === undefined) continue;
			yield compact ? `${k}:${v};` : `${indent}\t${k}: ${v};`;
		}
	}
}

// Function: rule
// Creates a `Rule` from selectors and mixed body inputs.
function rule(selector, ...body) {
	// TODO: We could do basic selector parsing to extract classnames, tagnames
	// and ids.
	const sel = Array.isArray(selector) ? selector : [selector];
	const props = {};
	for (const b of body) {
		if (typeof b === "string") {
			for (let line of b.split("\n")) {
				line = line.trim("");
				if (line.endsWith(";")) {
					line = line.substring(0, line.length - 1);
				}
				const i = line.indexOf(":");
				if (!line.startsWith("//") && i >= 0) {
					props[line.substring(0, i).trim()] = line.substring(i + 1).trim();
				}
			}
		} else {
			for (const [k, v] of properties(b)) {
				props[k] = v;
			}
		}
	}
	return new Rule(sel, props);
}

// Function: selectorchars
// Visits selector syntax outside strings, comments, attributes and escaped characters.
function* selectorchars(str) {
	let depth = 0;
	let attribute = 0;
	let quote;
	for (let i = 0; i < str.length; i++) {
		if (str[i] === "\\") {
			i++;
			continue;
		}
		if (quote) {
			if (str[i] === quote) quote = undefined;
			continue;
		}
		if (str[i] === "/" && str[i + 1] === "*") {
			const end = str.indexOf("*/", i + 2);
			if (end < 0) break;
			i = end + 1;
			continue;
		}
		const char = str[i];
		if (char === '"' || char === "'") {
			quote = char;
			continue;
		}
		if (char === "[") attribute++;
		if (char === "]") { attribute--; continue; }
		if (attribute) continue;
		if (char === ")") depth--;
		yield { char, index: i, depth };
		if (char === "(") depth++;
	}
}

// Function: splitselectors
// Splits selector lists without tearing apart functions, attributes or escapes.
const splitselectors = (str) => {
	const parts = [];
	let start = 0;
	for (const { char, index, depth } of selectorchars(str)) {
		if (char !== "," || depth !== 0) continue;
		parts.push(str.slice(start, index).trim());
		start = index + 1;
	}
	parts.push(str.slice(start).trim());
	return parts.filter(Boolean);
};

// Function: blockselectors
// Normalizes a selector value into a flat selector list.
const blockselectors = (selector) =>
	(Array.isArray(selector) ? selector : [selector])
		.flatMap((_) => splitselectors(`${_}`))
		.filter(Boolean);

// Function: blockcompose
// Composes parent and child selectors, including `&` replacement.
const blockcompose = (parents, selector) => {
	const children = blockselectors(selector);
	if (!parents || parents.length === 0) {
		return children;
	}
	const res = [];
	for (const parent of parents) {
		for (const child of children) {
			let composed = "";
			let start = 0;
			for (const { char, index } of selectorchars(child)) {
				if (char !== "&") continue;
				composed += child.slice(start, index) + parent;
				start = index + 1;
			}
			res.push(start ? composed + child.slice(start) : `${parent} ${child}`);
		}
	}
	return res;
};

// Function: blockmappings
// Normalizes nested block payloads into selector maps.
function* blockmappings(value) {
	if (value === null || value === undefined) {
		return;
	}
	if (Array.isArray(value)) {
		for (const _ of value) {
			yield* blockmappings(_);
		}
		return;
	}
	if (Object.getPrototypeOf(value) === Object.prototype) {
		yield value;
		return;
	}
	throw new Error(`Unsupported nested block value: ${value}`);
}

// Function: blockbody
// Expands a block body into concrete rules.
const blockbody = (selectors, body, rules) => {
	if (body === null || body === undefined) {
		return;
	}
	if (Array.isArray(body)) {
		for (const _ of body) {
			blockbody(selectors, _, rules);
		}
		return;
	}
	if (Object.getPrototypeOf(body) !== Object.prototype) {
		throw new Error(`Unsupported block body: ${body}`);
	}
	const props = {};
	const nested = [];
	for (const key in body) {
		const value = body[key];
		if (key === "...") {
			for (const mapping of blockmappings(value)) {
				for (const selector in mapping) {
					nested.push([blockcompose(selectors, selector), mapping[selector]]);
				}
			}
		} else if (value !== null && value !== undefined && Object.getPrototypeOf(value) === Object.prototype) {
			nested.push([blockcompose(selectors, key), value]);
		} else {
			props[key] = value;
		}
	}
	if (Object.keys(props).length > 0) {
		const style = {};
		for (const [k, v] of properties(props)) {
			style[k] = v;
		}
		rules.push(new Rule(selectors, style));
	}
	for (const [nestedSelectors, nestedBody] of nested) {
		blockbody(nestedSelectors, nestedBody, rules);
	}
};

// Function: block
// Creates a `Group` from nested selector maps.
const block = (...values) => {
	const rules = [];
	for (const value of values.flat()) {
		for (const mapping of blockmappings(value)) {
			for (const selector in mapping) {
				blockbody(blockcompose(undefined, selector), mapping[selector], rules);
			}
		}
	}
	return new Group(rules);
};

// Class: Group
// Collects rules and nested groups into a traversable unit.
class Group {
	constructor(contents, name = undefined) {
		this.contents = [];
		for (const v of contents) {
			if (Array.isArray(v)) {
				this.contents = this.contents.concat(v);
			} else {
				this.contents.push(v);
			}
		}
		this.name = name;
	}
	*[Symbol.iterator]() {
		yield* this.contents;
	}
	*docs(path = undefined) {
		path = this.name ? (path ? [...path, this.name] : [this.name]) : path;
		yield* docentries(this.contents, path);
	}

	*lines(compact = true, depth = 0) {
		if (!compact && this.name) {
			yield `/* @${this.constructor.name.toLowerCase()} ${this.name} */`;
		}
		yield* render(compact, this.contents, depth);
		if (!compact && this.name) {
			yield `/* @end ${this.name} */`;
		}
	}
}

// Function: group
// Shorthand for creating a `Group` from rule values.
const group = (...rules) => new Group(rules);

// Function: media
// Creates an `@media` at-rule containing regular ui.css rules or groups.
const media = (query, ...contents) => new AtRule("media", query, contents.flat());

// Function: supports
// Creates an `@supports` at-rule containing regular ui.css rules or groups.
const supports = (query, ...contents) => new AtRule("supports", query, contents.flat());

// Function: container
// Creates an `@container` at-rule (size, style or anchored queries).
const container = (query, ...contents) => new AtRule("container", query, contents.flat());

// Function: keyframes
// Creates an `@keyframes` at-rule from a frame-to-properties mapping.
const keyframes = (name, frames) =>
	new AtRule(
		"keyframes",
		name,
		Object.entries(frames).map(([selector, props]) => rule(selector, props)),
	);

// Class: Layer
// Specialized group that emits its content inside `@layer`.
class Layer extends Group {
	*lines(compact = true, depth = 0) {
		const embed = typeof process !== "undefined" && process.env?.UICSS_EMBED
		const shouldWrap = this.name && !embed;
		const indent = compact ? "" : "\t".repeat(depth);
		if (shouldWrap) {
			yield compact
				? `@layer ${this.name} {`
				: `${indent}@layer ${this.name} {`;
		}
		for (const line of super.lines(compact, shouldWrap ? depth + 1 : depth)) {
			yield line;
		}
		if (shouldWrap) {
			yield `${indent}}`;
		}
	}
}

// Function: layer
// Shorthand for creating a `Layer` from rule values.
const layer = (...rules) => new Layer(rules);

// Function: layers
// Converts an object of named groups into layer instances.
const layers = (layers) => {
	const res = [];
	for (const k in layers) {
		const l = layer(layers[k]);
		l.name = k;
		res.push(l);
	}
	return res;
};

// Function: named
// Converts a key/value map into named groups for organization.
const named = (mapping) => {
	const items = [];
	for (const k in mapping) {
		const v = mapping[k];
		if (v instanceof Group) {
			v.name = k;
			items.push(v);
		} else {
			items.push(new Group(Array.isArray(v) ? v : v ? [v] : [], k));
		}
	}
	return new Group(items);
};

const tokenlike = (value) =>
	value instanceof Tokens ||
	(value instanceof Group && value.contents.every(tokenlike));

const scopedselectors = (parents, selectors) =>
	blockselectors(parents).flatMap((parent) =>
		blockselectors(selectors).flatMap((selector) => {
			const rerooted = rerootselector(selector);
			const composed = blockcompose([parent], rerooted);
			// Root branches and sibling combinators must not escape the host.
			return [...selectorchars(rerooted)].some(({ char }) => char === "&")
				? composed.map((value) => {
					const pseudo = [...selectorchars(value)].find(({ char, index, depth }) =>
						char === ":" && depth === 0 && /^:(?::|(?:before|after|first-line|first-letter)(?![\w-]))/.test(value.slice(index)),
					)?.index ?? value.length;
					return `${value.slice(0, pseudo)}:where(${parent}, ${parent} *)${value.slice(pseudo)}`;
				})
				: composed;
		}),
	);

const scopedcontent = (value, selector) => {
	if (value === null || value === undefined) {
		return [];
	}
	if (Array.isArray(value)) {
		return value.flatMap((_) => scopedcontent(_, selector));
	}
	if (value instanceof AtRule) {
		return [
			value.name === "media" || value.name === "supports" || value.name === "container" ? guard(value, selector) : value,
		];
	}
	if (value instanceof Tokens) {
		const res = new Tokens(value.contents, selector);
		res.name = value.name;
		return [res];
	}
	if (value instanceof Group) {
		return [new Group(value.contents.flatMap((_) => scopedcontent(_, selector)), value.name)];
	}
	if (value instanceof NestingRule) {
		const selectors = scopedselectors(selector, value.selectors);
		const contents = [];
		if (Object.keys(value.properties).length > 0) {
			contents.push(new Rule(selectors, value.properties));
		}
		for (const child of value.children) {
			contents.push(...scopedcontent(child, selectors));
		}
		return contents;
	}
	if (value instanceof Rule) {
		return [new Rule(scopedselectors(selector, value.selectors), value.properties)];
	}
	return [value];
};

const rerootselector = (selector) => {
	let result = "";
	let start = 0;
	for (const { char, index } of selectorchars(selector)) {
		if (char !== ":" || !/^:root(?![\w-])/.test(selector.slice(index))) continue;
		result += `${selector.slice(start, index)}&`;
		start = index + root.length;
	}
	return result + selector.slice(start);
};

// Function: guard
// Scopes CSS values under a root selector with concrete selectors.
const guard = (value, selector) => {
	if (!selector || value === null || value === undefined) {
		return value;
	}
	if (Array.isArray(value)) {
		return value.map((_) => guard(_, selector));
	}
	if (value instanceof Tokens) {
		const res = new Tokens(value.contents, selector);
		res.name = value.name;
		return res;
	}
	if (value instanceof Layer) {
		const contents = tokenlike(value)
			? value.contents.map((_) => guard(_, selector))
			: value.contents.flatMap((_) => scopedcontent(_, selector));
		const res = new Layer(contents);
		res.name = value.name;
		return res;
	}
	if (value instanceof Group) {
		const contents = tokenlike(value)
			? value.contents.map((_) => guard(_, selector))
			: value.contents.flatMap((_) => scopedcontent(_, selector));
		const res = new Group(contents, value.name);
		return res;
	}
	if (value instanceof NestingRule) {
		return new Group(scopedcontent(value, selector));
	}
	if (value instanceof AtRule) {
		return value.name === "media" || value.name === "supports" || value.name === "container"
			? new AtRule(
					value.name,
					value.prelude,
					value.contents.map((_) => guard(_, selector)),
				)
			: value;
	}
	if (value instanceof Rule) {
		return scopedcontent(value, selector)[0];
	}
	if (value.constructor === Object) {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, guard(v, selector)]));
	}
	return value;
};

// ----------------------------------------------------------------------------
//
// TOKENS
//
// ----------------------------------------------------------------------------

// Class: Token
// Represents a single design token rendered as a CSS variable.
class Token {
	constructor(name, value) {
		this.name = name;
		this.value = value;
		this.ref = `--${this.name.replaceAll(".", "-").toLowerCase()}`;
	}
	*lines() {
		yield `${this.ref}: ${this.value};`;
	}
	*docs(path) {
		yield {
			type: "Token",
			name: this.ref,
			value: `${this.value}`,
			path: path ? [...path, this.name] : ["tokens", ...this.name.split(".")],
		};
	}

	toString() {
		return `var(${this.ref}, ${this.value})`;
	}
}

// Class: Tokens
// Group wrapper that expands objects into token declarations.
class Tokens extends Group {
	constructor(contents, selector = ":root") {
		super(contents);
		this.selector = selector;
	}
	static *Expand(collection, prefix = undefined) {
		if (Array.isArray(collection)) {
			for (const v of collection) {
				for (const w of Tokens.Expand(v, prefix)) {
					yield w;
				}
			}
		} else {
			for (const k in collection) {
				const v = collection[k];
				// Strip trailing underscore from key before processing
				const cleanKey = k.endsWith("_") ? k.slice(0, -1) : k;
				const p = prefix
					? `${prefix}.${cleanKey.replaceAll("_", ".")}`
					: cleanKey.replaceAll("_", ".");
				switch (v?.constructor) {
					case Object:
						for (const _ of Tokens.Expand(v, p)) {
							yield _;
						}
						break;
					case Array:
						for (let i = 0; i < v.length; i++) {
							yield new Token(p ? `${p}.${i}` : `${i}`, v[i]);
						}
						break;
					case undefined:
						console.warn(`[uicss] Undefined key '${k}' in`, {
							collection,
						});
						break;
					default:
						yield new Token(p, v);
						break;
				}
			}
		}
	}
	*lines(compact = true, depth = 0) {
		const indent = compact ? "" : "\t".repeat(depth);
		if (!compact) {
			yield `${indent}/* @tokens */`;
		}
		yield compact ? `${this.selector}{` : `${indent}${this.selector} {`;
		for (const token of this.contents) {
			for (const line of token.lines(compact, depth + 1)) {
				yield line;
			}
		}
		yield `${indent}}`;
	}
}

// Function: tokens
// Creates a `Tokens` group from one or more token collections.
const tokens = (...values) => {
	return new Tokens([...Tokens.Expand(values)]);
};

// ----------------------------------------------------------------------------
//
// OUTPUT
//
// ----------------------------------------------------------------------------

// Function: render
// Recursively renders values that expose a `lines()` generator.
function* renderables(values) {
	for (const v of values) {
		if (v === null || v === undefined) {
			continue;
		}
		if (Array.isArray(v)) {
			yield* renderables(v);
		} else if (v.constructor === Object) {
			yield* renderables(Object.values(v));
		} else if (typeof v.lines === "function") {
			yield v;
		}
	}
}

function* render(compact, values, depth = 0) {
	for (const value of renderables(values)) yield* value.lines(compact, depth);
}

// Function: css
// Renders a readable stylesheet. Use css.compact for distribution output.
function* css(...values) {
	yield* render(false, values);
}

// Function: css.compact
// Renders stylesheet values without formatting-only whitespace or comments.
css.compact = function* (...values) {
	yield* render(true, values);
};

// Function: docs
// Recursively emits documentation entries from documentable values.
function* docs(...values) {
	yield* docentries(values);
}

function* docentries(values, path) {
	for (const v of values) {
		if (v === null || v === undefined) {
			continue;
		}
		if (Array.isArray(v)) {
			yield* docentries(v, path);
		} else if (v.constructor === Object) {
			yield* docentries(Object.values(v), path);
		} else if (typeof v.docs === "function") {
			for (const _ of v.docs(path)) {
				yield _;
			}
		}
	}
}

// --
// Injects the styles directly as stylesheets into the DOM.
// Function: css.mount
// Mounts generated style blocks into `document.head` when available.
css.mount = (...values) => {
	const res = [];
	if (!globalThis.document) return res;
	for (const s of renderables(values)) {
		const style = globalThis.document.createElement("style");
		if (s.name) {
			style.setAttribute("id", `uicss-${s.name}`);
		}
		style.textContent = [...render(true, [s])].join("\n");
		globalThis.document.head.appendChild(style);
		res.push(style);
	}
	return res;
};

// ----------------------------------------------------------------------------
//
// EXPORTS
//
// ----------------------------------------------------------------------------

// Function: nesting
// Creates a NestingRule with native CSS nesting. The parent selector and
// properties are given first, followed by child Rule objects that will be
// emitted inside the parent block using their selectors as-is (typically
// starting with `&`).
const nesting = (selector, props_, ...children) => {
	const sel = Array.isArray(selector) ? selector : [selector];
	const props = {};
	for (const [k, v] of properties(props_)) {
		props[k] = v;
	}
	return new NestingRule(sel, props, children.flat());
};

const VERSION = "1.0.0";

export {
	VERSION,
	blended,
	block,
	blockcompose,
	classes,
	container,
	contrast,
	cross,
	css,
	docs,
	group,
	guard,
	keyframes,
	layer,
	layers,
	media,
	supports,
	mods,
	motionOrigin,
	named,
	nesting,
	on,
	percentages,
	root,
	rule,
	selectorchars,
	sides,
	sizenames,
	sizes,
	splitselectors,
	times,
	tokens,
	percent,
	vars,
	where,
};
export default Object.assign(css, {
	VERSION,
	css,
	rule,
	mods,
	block,
	vars,
	nesting,
	group,
	guard,
	keyframes,
	named,
	media,
	supports,
	container,
	percent,
	layer,
	root,
});
// EOF
