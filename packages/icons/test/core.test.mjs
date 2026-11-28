// مجموعهٔ پرکاربرد: اندازه، یکتایی، ترتیب جستجو و هم‌خوانی خروجی‌های core با بستهٔ کامل
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { icons, coreIcons, isCoreIcon, searchIcons, iconSvg } from "../dist/index.js";
import * as core from "../dist/core/index.js";
import * as CoreReact from "../dist/core/react.js";
import * as R from "../dist/react.js";

test("core is a curated 2–3k subset of real, unique icons", () => {
  assert.ok(coreIcons.length >= 2000 && coreIcons.length <= 3000, `core has ${coreIcons.length}`);
  assert.equal(new Set(coreIcons).size, coreIcons.length);
  for (const n of coreIcons) assert.ok(icons[n], n);
  for (const n of ["search", "home", "user", "settings", "trash", "plus", "check", "calendar", "bell", "lock", "brand-ir-banks-melli"]) {
    assert.ok(isCoreIcon(n), `${n} is core`);
  }
  assert.ok(coreIcons.indexOf("search") < 50, "the most common icons rank first");
});

test("search returns core icons first, ranked, without dropping the rest", () => {
  const hits = searchIcons("arrow");
  const firstRest = hits.findIndex((n) => !isCoreIcon(n));
  assert.ok(firstRest > 0, "core hits come first");
  assert.ok(hits.slice(firstRest).every((n) => !isCoreIcon(n)), "no core icon after the rest");
  assert.ok(hits.length > firstRest, "non-core matches are still returned");
  assert.ok(searchIcons("جستجو").includes("search"));
});

test("@kashi-ui/icons/core holds only core icons with identical output", () => {
  assert.deepEqual(core.iconNames, coreIcons);
  assert.equal(core.iconSvg("search", { idPrefix: "t" }), iconSvg("search", { idPrefix: "t" }));
  const rest = Object.keys(icons).find((n) => !isCoreIcon(n));
  assert.equal(core.icons[rest], undefined);
  assert.ok(core.searchIcons("arrow").every((n) => isCoreIcon(n)));
  for (const g of core.categoryGroups) for (const c of g.categories) assert.ok(core.categories[c], c);
});

test("core/react <Icon> renders core names like the full set and nothing else", () => {
  assert.equal(
    renderToStaticMarkup(createElement(CoreReact.Icon, { name: "search", variant: "bold" })),
    renderToStaticMarkup(createElement(R.Icon, { name: "search", variant: "bold" })),
  );
  assert.equal(CoreReact.IconSearch, R.IconSearch, "named exports are the same components");
  const rest = Object.keys(icons).find((n) => !isCoreIcon(n));
  assert.equal(renderToStaticMarkup(createElement(CoreReact.Icon, { name: rest })), "");
});
