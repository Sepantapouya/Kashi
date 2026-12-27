import { test } from "node:test";
import assert from "node:assert/strict";
import { K, mount } from "./setup.mjs";

K.setLocale("en");

// ویژگی‌های کمینه برای هر عنصر تا متن‌های داخلی‌اش ساخته شوند
const ATTRS = {
  "kashi-data-import": `fields='[{"key":"nid","label":"National ID","type":"nationalId","required":true}]'`,
  "kashi-pivot-table": `caption="Sales" configurable exportable fields='[{"key":"city","label":"City"},{"key":"item","label":"Item"},{"key":"month","label":"Month"},{"key":"amount","label":"Amount","kind":"measure"}]' rows="city,item" columns="month" data='[{"city":"Tehran","item":"Tea","month":"","amount":1200}]'`,
  "kashi-org-chart": `items='[{"id":"a","name":"Sara","title":"CEO","children":[{"id":"b","name":"Ali"}]}]'`,
  "kashi-barcode": 'value="KSH-1"',
  "kashi-audio-player": 'duration="75"',
  "kashi-audio-recorder": "",
  "kashi-reasoning": `thinking steps='[{"title":"Read"},{"title":"Count","status":"running"},{"title":"Write","status":"pending"},{"title":"Send","status":"error"}]'`,
  "kashi-sources": `items='[{"title":"A","url":"https://a.com"},{"title":"B"},{"title":"C"},{"title":"D"},{"title":"E"},{"title":"F"}]'`,
  "kashi-citation": 'index="1" heading="Returns" url="https://a.com"',
  "kashi-tool-call": 'name="Search" status="error" error="Down" retry seconds="1.2" open input="a" output="b"',
  "kashi-approval-card": 'heading="Send email" rememberable',
  "kashi-message-feedback": "",
  "kashi-product-card": 'heading="Pot" price="90" old-price="120" stock="2" rating="4.5" reviews="12" addable favoritable',
  "kashi-pricing-card": `heading="Pro" old-price="120" featured features='[{"text":"Support","included":false}]'`,
  "kashi-testimonial": 'name="Sara" rating="4.5"',
  "kashi-announcement-bar": "",
  "kashi-site-footer": `phone="123" email="a@b.com" address="Tehran" legal='[{"label":"Terms","href":"#"}]' columns='[{"title":"Shop","links":[{"label":"Cart","href":"#","external":true}]}]'`,
  "kashi-list": 'header="Messages"',
  "kashi-list-item": 'heading="Sara" removable',
  "kashi-split-button": 'label="Publish"',
  "kashi-fab": 'label="New order"',
  "kashi-fab-menu": 'label="Add"',
  "kashi-link": 'href="#" external',
  "kashi-info-label": 'label="Rate"',
  "kashi-gauge": 'label="CPU" value="68" warning="60" critical="90"',
  "kashi-activity-rings": `rings='[{"label":"Steps","value":7400,"max":10000}]'`,
  "kashi-persona": 'name="Sara" status="online"',
  "kashi-date-wheel-picker": 'value="2026-11-07"',
  "kashi-time-wheel-picker": 'value="14:30"',
  "kashi-bill-id": 'value="7748317800142"',
  "kashi-payment-id": 'bill-id="7748317800142" value="1770160"',
  "kashi-signature-pad": 'label="Signature"',
  "kashi-image-cropper": 'src="a.jpg" alt="Photo"',
  "kashi-gantt": 'today="2026-11-03" editable tasks=\'[{"id":"a","name":"Design","start":"2026-11-01","end":"2026-11-05","progress":40},{"id":"b","name":"Build","start":"2026-11-06","end":"2026-11-12","dependsOn":["a"]}]\'',
  "kashi-invoice": 'data=\'{"number":"1001","date":"2026-11-07","seller":{"name":"Kashi Co.","economicCode":"10380284790"},"buyer":{"name":"Sara"},"items":[{"description":"Design","quantity":2,"unitPrice":5000000,"discount":1000}]}\'',
  "kashi-infinite-scroll": "has-more loading",
  "kashi-input": 'label="Name" optional clearable type="password" value="x" show-count maxlength="10"',
  "kashi-banner": "dismissible",
  "kashi-price": 'value="1250000" min="2000000"',
  "kashi-calendar": 'value="2026-11-07" holidays',
  "kashi-date-picker": 'value="2026-11-07"',
  "kashi-money": 'value="1250000" signed',
  "kashi-date": 'datetime="2026-11-07" format="full"',
  "kashi-relative-time": `datetime="${new Date(Date.now() - 5 * 60000).toISOString()}"`,
  "kashi-countdown": 'seconds="3725" variant="blocks"',
  "kashi-tag-input": 'value="a,b" max="2"',
  "kashi-number-input": 'value="1200" thousands',
  "kashi-rating": 'value="3"',
  "kashi-pagination": 'page="2" total="9"',
  "kashi-multi-select": 'value="a"',
  "kashi-slider": 'range value="10,50" label="Price"',
  "kashi-password-strength": 'password="abc"',
  "kashi-persian-textarea": 'value="two  spaces"',
  "kashi-time-input": 'value="25:70"',
  "kashi-time-picker": 'value="09:30" min="08:00"',
  "kashi-time-clock": 'value="21:40"',
  "kashi-inline-edit": 'label="Name"',
  "kashi-date-range-picker": "",
  "kashi-month-picker": 'value="1405-08"',
  "kashi-bar-chart": `data='[{"label":"Jan","value":1500},{"label":"Feb","value":2500000}]' label="Sales"`,
  "kashi-pie-chart": `data='[{"label":"A","value":1},{"label":"B","value":2},{"label":"C","value":3},{"label":"D","value":4},{"label":"E","value":5},{"label":"F","value":6}]' label="Share"`,
  "kashi-line-chart": `labels='["Jan","Feb"]' series='[{"name":"A","values":[1,2]}]' label="Trend"`,
  "kashi-activity-heatmap": 'year="1405"',
  "kashi-appointment-picker": 'start="2026-11-07" value="2026-11-07 10:00"',
  "kashi-carousel": "autoplay lightbox effect=\"fade\"",
  "kashi-tour": "",
  "kashi-file-upload": "name=\"f\" required max-dimension=\"1600\"",
  "kashi-color-picker": "",
  "kashi-economic-code": 'value="10380284790"',
  "kashi-sayad": 'value="1234567890123456"',
  "kashi-tax-id": 'value="a1123456789012345678"',
  "kashi-badge": "removable dot",
  "kashi-avatar": 'name="Sara Ahmadi" status="online"',
  "kashi-avatar-group": 'max="1"',
  "kashi-card": 'heading="Plan" description="Yearly"',
  "kashi-empty-state": 'preset="no-results"',
  "kashi-stat-card": 'label="Sales" value="1200" change="12.5"',
  "kashi-alert": 'tone="error" heading="Oops" dismissible',
  "kashi-meter": 'label="Storage" value="9.5" max="10" unit="GB"',
  "kashi-progress": 'label="Upload" value="40" show-value',
  "kashi-stepper": 'current="1"',
  "kashi-button": "loading",
  "kashi-button-group": 'label="Align" toggle="single"',
  "kashi-breadcrumb": 'max-items="2"',
  "kashi-checkbox": 'label="Agree" description="Terms"',
  "kashi-switch": 'label="Dark mode"',
  "kashi-radio-group": 'label="Plan" hint="Pick one"',
  "kashi-select": 'label="City" placeholder="Choose"',
  "kashi-drawer": 'heading="Filters"',
  "kashi-bottom-sheet": 'heading="Pay" snap-points="0.5, 0.9"',
  "kashi-notification-list": `now="2026-11-07T12:00:00" items='[{"id":"1","title":"Order shipped","time":"2026-11-07T10:00:00"},{"id":"2","title":"Paid","time":"2026-11-05T10:00:00","read":true}]' settings view-all-href="#"`,
  "kashi-notification-center": `now="2026-11-07T12:00:00" items='[{"id":"1","title":"Order shipped","time":"2026-11-07T10:00:00"}]'`,
  "kashi-chat-message": `from="user" status="read" edited copyable retry feedback time="${new Date(Date.now() - 5 * 60000).toISOString()}"`,
  "kashi-typing-indicator": 'name="Sara" show-label',
  "kashi-chat-composer": 'attach max-length="10" value="hello world!" show-hint',
  "kashi-streaming-text": 'text="Hello there" streaming',
  "kashi-code-block": 'code="const a = 1;" line-numbers',
  "kashi-kanban": "addable",
  "kashi-scheduler": 'date="2026-11-07" now="2026-11-07T10:00:00" events=\'[{"id":"1","title":"Standup","start":"2026-11-07T09:00:00","end":"2026-11-07T09:30:00"}]\'',
  "kashi-qr-code": 'value="hello"',
  "kashi-rich-text": 'label="Bio"',
  "kashi-bank-card": 'number="6037991234567893" iban="IR270170000000100324200001" holder="Sara" expiry="08/05" masked',
  "kashi-receipt": 'amount="1250000" merchant="Shop" tracking-code="583920" reference-id="12" card-number="6037991234567893" date="2026-11-07T10:24:00"',
  "kashi-date-tile": 'date="2026-03-21"',
  "kashi-business-hours": 'now="2026-11-07T10:00:00"',
  "kashi-description-list": 'heading="Order" columns="2" variant="bordered"',
  "kashi-cascader": 'label="Place" value="a/a1"',
  "kashi-tree-select": 'label="Units" multiple expanded="a" value="a1"',
  "kashi-transfer-list": 'value="b"',
  "kashi-filter-builder": `fields='[{"name":"status","label":"Status","type":"select","options":[{"value":"on","label":"On"}]},{"name":"amount","label":"Amount","type":"money"},{"name":"date","label":"Date","type":"date"}]' value='{"combinator":"and","rules":[{"field":"status","operator":"eq","value":"on"},{"field":"amount","operator":"between","value":[1000,null]},{"combinator":"or","rules":[{"field":"date","operator":"after","value":"2026-11-07"}]}]}'`,
};
const CHILDREN = {
  "kashi-multi-select": '<option value="a">A</option><option value="b">B</option>',
  "kashi-carousel": "<div data-thumb=\"a.jpg\">1</div><div data-thumb=\"b.jpg\">2</div>",
  "kashi-splitter": "<div>a</div><div>b</div>",
  "kashi-tabs": '<div data-tab="One">1</div>',
  "kashi-data-table": "",
  "kashi-badge": "Tag",
  "kashi-avatar-group": '<kashi-avatar name="Ali"></kashi-avatar><kashi-avatar name="Sara"></kashi-avatar>',
  "kashi-timeline": `<div data-title="Created" data-time="${new Date(Date.now() - 5 * 60000).toISOString()}"></div>`,
  "kashi-stepper": "<li>Cart</li><li>Address</li><li>Pay</li>",
  "kashi-button": "Save",
  "kashi-button-group": '<button class="k-btn k-btn--secondary">Left</button>',
  "kashi-segmented-control": '<option value="a">List</option><option value="b">Grid</option>',
  "kashi-breadcrumb": '<a href="/">Home</a><a href="/d">Docs</a><span>Page</span>',
  "kashi-accordion": "<details><summary>Q</summary>A</details>",
  "kashi-radio-group": '<option value="a" data-description="Fast" data-badge="New">A</option>',
  "kashi-select": '<option value="a">A</option>',
  "kashi-navbar": '<b slot="brand">Logo</b><a href="#" aria-current="page">Home</a>',
  "kashi-chat": '<kashi-chat-message from="user">Hi</kashi-chat-message>',
  "kashi-sortable": "<li>One</li><li>Two</li>",
  "kashi-kanban": '<section data-column="a" data-title="Todo"><div data-id="1">Card</div></section><section data-column="b" data-title="Done"></section>',
  "kashi-gallery": '<img src="a.jpg" alt="A"><img src="b.jpg" alt="B">',
  "kashi-form": '<form><kashi-input name="n" data-rules="required"></kashi-input></form>',
  "kashi-description-list": '<div data-label="Code" data-copyable>A-12</div><div data-label="Note"></div>',
  "kashi-cascader": '<ul><li data-value="a">North<ul><li data-value="a1">Hill</li></ul></li></ul>',
  "kashi-tree-select": '<ul><li data-value="a">Sales<ul><li data-value="a1">East</li><li data-value="a2">West</li></ul></li></ul>',
  "kashi-transfer-list": '<option value="a">Alpha</option><option value="b">Beta</option><option value="c" disabled>Gamma</option>',
};
const PERSIAN = /[؀-ۿ]/;

/** متن‌ها و ویژگی‌های دیدنی یا خواندنی، بدون داده‌های فارسی ذاتی: نام استان و شهر، و پلاک که روی خودروی واقعی هم حروف و ارقام فارسی دارد */
function visible(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll(".k-iran-map__svg, .k-listbox, .k-plate__letter, .k-plate__region-label, template, script").forEach((n) => n.remove());
  clone.querySelectorAll(".k-plate__seg").forEach((n) => n.removeAttribute("placeholder"));
  const parts = [clone.textContent];
  for (const n of [clone, ...clone.querySelectorAll("*")]) for (const a of ["aria-label", "placeholder", "title", "aria-valuetext", "aria-roledescription"]) {
    const v = n.getAttribute?.(a);
    if (v) parts.push(v);
  }
  return parts.join(" | ");
}

// import عنصرهای داخل HTML را پیش از setLocale می‌سازد؛ متن فارسیِ همان ساخت نباید بماند
for (const tag of K.KASHI_ELEMENTS) {
  test(`setLocale پس از ساخته شدن <${tag}>`, async () => {
    const html = `<${tag} ${ATTRS[tag] ?? ""}>${CHILDREN[tag] ?? ""}</${tag}>`, tick = () => new Promise((r) => setTimeout(r, 0));
    K.setLocale("en");
    const fresh = mount(html);
    await tick();
    const want = visible(fresh), count = fresh.querySelectorAll("*").length;
    fresh.remove();
    K.setLocale("fa");
    const el = mount(html);
    await tick();
    K.setLocale("en");
    await tick();
    assert.equal(visible(el), want);
    assert.equal(el.querySelectorAll("*").length, count);
  });
}

for (const tag of K.KASHI_ELEMENTS) {
  test(`setLocale("en"): <${tag}> بدون متن فارسی`, async () => {
    const el = mount(`<${tag} ${ATTRS[tag] ?? ""}>${CHILDREN[tag] ?? ""}</${tag}>`);
    await new Promise((r) => setTimeout(r, 0));
    const text = visible(el);
    const hit = text.match(new RegExp(`.{0,40}${PERSIAN.source}+.{0,20}`));
    assert.equal(hit, null, `${tag}: ${hit?.[0]}`);
  });
}

test('setLocale("en"): تاریخ، عدد و مبلغ انگلیسی', () => {
  assert.match(mount('<kashi-date datetime="2026-11-07" format="full"></kashi-date>').textContent, /Saturday, 16 Aban 1405/);
  assert.match(mount('<kashi-money value="1250000"></kashi-money>').textContent, /1,250,000/);
  const price = mount('<kashi-price value="1250000"></kashi-price>');
  assert.match(price.textContent, /one million two hundred fifty thousand Toman/);
});

test("setLocale وسط کار: نوشتهٔ کاربر و مقدارِ گذاشته‌شده با کد می‌مانند", async () => {
  K.setLocale("fa");
  const typed = mount('<kashi-input label="Name"></kashi-input>'), set = mount('<kashi-input label="City"></kashi-input>');
  const input = typed.querySelector("input");
  input.value = "Sara";
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
  set.value = "Tehran";
  K.setLocale("en");
  assert.equal(typed.querySelector("input").value, "Sara");
  assert.equal(set.value, "Tehran");
  assert.equal(set.querySelector("input").value, "Tehran");
});

test("setLocale: همهٔ متن‌های جدول", () => {
  K.setLocale("fa");
  const el = mount('<kashi-data-table selectable searchable editable exportable><table class="k-table"><thead><tr><th data-edit="text">City</th></tr></thead><tbody><tr data-id="1"><td>Tehran</td></tr></tbody></table></kashi-data-table>');
  K.setLocale("en");
  assert.equal(el.querySelector("thead input").getAttribute("aria-label"), "Select all rows");
  assert.match(el.querySelector("input[type=search]").placeholder, /^Search/);
  assert.equal(el.querySelectorAll(".k-table__export").length, 1);
  assert.doesNotMatch(visible(el), PERSIAN);
});
