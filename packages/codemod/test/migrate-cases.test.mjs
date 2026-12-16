// نمونه‌های واقعی برای مسیرهایی که پیمایش ساده‌ی propها به آن‌ها نمی‌رسد: DatePicker با کتابخانهٔ تاریخ، slotها،
// فرزندهای سبک قدیم antd (TabPane، Panel، Step، Option)، آرایه‌های گزینه و ستون، و اندازهٔ عددی.
// هر نمونه: ابزار نباید بشکند، باید چیزی تبدیل یا گزارش کند، و اگر انتظار مشخصی هست، در خروجی دیده شود.
import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateSources } from "../src/migrate/run.mjs";

function run(from, code, file = "Case.tsx") {
  const { outputs } = migrateSources(from, [{ file, code }]);
  const [r] = outputs;
  assert.equal(r.error, undefined, r.error);
  assert.ok(r.changes.length + r.manual.length > 0, "نه تغییری، نه گزارشی");
  return r;
}
const comp = (imports, body) => `import { useState } from "react";\n${imports}\n\nexport function C() {\n  const [v, setV] = useState<any>(null);\n  return (\n    <>\n${body}\n    </>\n  );\n}\n`;

test("MUI DatePicker با dayjs: همهٔ propهای تاریخ", () => {
  const r = run("mui", comp(`import dayjs from "dayjs";\nimport { DatePicker } from "@mui/x-date-pickers/DatePicker";\nimport TextField from "@mui/material/TextField";`, [
    `<DatePicker label="تولد" value={v} onChange={(d) => setV(d)} minDate={dayjs()} maxDate={dayjs().add(1, "year")} />`,
    `<DatePicker defaultValue={dayjs()} disablePast disableFuture={v} shouldDisableDate={(d) => d.day() === 5} />`,
    `<DatePicker format="YYYY/MM/DD" views={["year", "month", "day"]} />`,
    `<DatePicker views={["year"]} />`,
    `<DatePicker slotProps={{ textField: { helperText: "راهنما", error: true, required: true, fullWidth: true } }} />`,
    `<DatePicker slotProps={{ textField: { InputProps: {} } }} />`,
    `<DatePicker slotProps={{ popper: {} }} />`,
    `<DatePicker slotProps={v} />`,
    `<DatePicker inputFormat="YYYY/MM/DD" renderInput={(params) => <TextField {...params} helperText="h" />} />`,
    `<DatePicker timezone="UTC" />`,
  ].join("\n")));
  assert.match(r.code, /DatePicker/);
});

test("antd DatePicker با dayjs و moment و Date", () => {
  for (const [imp, val] of [[`import dayjs from "dayjs";`, "dayjs()"], [`import moment from "moment";`, "moment()"], [``, "new Date()"]]) {
    run("antd", comp(`${imp}\nimport { DatePicker } from "antd";`, [
      `<DatePicker value={v} onChange={(d, s) => setV(s)} format="YYYY-MM-DD" />`,
      `<DatePicker defaultValue={${val}} disabledDate={(d) => !!d} size="small" allowClear status="error" picker="date" />`,
      `<DatePicker status="warning" picker="month" showTime locale={{}} />`,
      `<DatePicker format={v} />`,
    ].join("\n")));
  }
});

test("MUI TextField: InputLabelProps، slotProps و inputProps", () => {
  run("mui", comp(`import TextField from "@mui/material/TextField";`, [
    `<TextField label="نام" InputLabelProps={{ shrink: true }} />`,
    `<TextField label="نام" InputLabelProps={{ style: {} }} />`,
    `<TextField label="نام" slotProps={{ inputLabel: { shrink: true }, formHelperText: { shrink: true }, htmlInput: { maxLength: 10 } }} />`,
    `<TextField label="کد" inputProps={{ maxLength: 10, inputMode: "numeric", pattern: "[0-9]*" }} />`,
    `<TextField label="کد" inputProps={{ "data-x": 1 }} />`,
    `<TextField label="کد" inputProps={v} />`,
  ].join("\n")));
});

test("MUI Avatar با اندازهٔ پیکسلی، Slider با marks، Autocomplete با فهرست رشته", () => {
  const r = run("mui", comp(`import { Avatar, Slider, Autocomplete, TextField, Box } from "@mui/material";`, [
    ...[20, 30, 40, 48, 60, 90].map((px) => `<Avatar sx={{ width: ${px}, height: ${px} }}>س</Avatar>`),
    `<Avatar sx={{ width: v, height: v }}>س</Avatar>`,
    `<Slider marks={[{ value: 0, label: "صفر" }, { value: 50 }]} />`,
    `<Slider marks={[0, 50, 100]} />`,
    `<Slider marks={v} />`,
    `<Autocomplete options={["سیب", "انار"]} renderInput={(p) => <TextField {...p} label="میوه" />} />`,
    `<Autocomplete multiple options={["سیب", "انار"]} renderInput={(p) => <TextField {...p} label="میوه" />} />`,
    `<Box component="img" src="/a.png" alt="" />`,
    `<Box component="label" htmlFor="x">برچسب</Box>`,
  ].join("\n")));
  assert.match(r.code, /Avatar/);
});

test("MUI DataGrid ستون‌ها و Stepper با map", () => {
  run("mui", comp(`import { DataGrid } from "@mui/x-data-grid";\nimport { Stepper, Step, StepLabel } from "@mui/material";`, [
    `<DataGrid rows={[]} columns={[{ field: "name" }, { field: "age", headerName: "سن", type: "number", width: 80, align: "right", headerAlign: "center", sortable: true, flex: 1 }]} />`,
    `<DataGrid rows={[]} columns={[{ field: "x", type: "date" }]} />`,
    `<DataGrid rows={[]} columns={[{ field: "x", renderCell: () => null }]} />`,
    `<Stepper activeStep={1}>{["الف", "ب"].map((label, i) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}</Stepper>`,
    `<Stepper activeStep={1}>{v.map((s) => { return <Step key={s}><StepLabel>{s}</StepLabel></Step>; })}</Stepper>`,
    `<Stepper activeStep={1}>{v.map(function (s) { return null; })}</Stepper>`,
    `<Stepper activeStep={1}>{v.map((s) => null)}</Stepper>`,
    `<Stepper activeStep={1}>{v}</Stepper>`,
  ].join("\n")));
});

test("antd: Select و AutoComplete با Option، Radio.Group، Slider marks، گزینه‌های شیء", () => {
  run("antd", comp(`import { Select, AutoComplete, Radio, Slider } from "antd";`, [
    `<Select size="large" filterOption value={v} onChange={setV}><Select.Option value="a">الف</Select.Option><Select.Option value="b" disabled>ب</Select.Option></Select>`,
    `<Select><Select.Option value={1}>یک</Select.Option></Select>`,
    `<Select>{v}</Select>`,
    `<Select><div /></Select>`,
    `<Select filterOption={(i, o) => true} options={[{ value: "a", label: "الف" }, { label: "گروه", options: [] }]} />`,
    `<Select options={[{ value: 1, label: "یک" }]} />`,
    `<AutoComplete size="middle" options={[{ value: "a" }]} />`,
    `<AutoComplete size="large" />`,
    `<AutoComplete><AutoComplete.Option value="a">الف</AutoComplete.Option></AutoComplete>`,
    `<Radio.Group value={v} onChange={(e) => setV(e.target.value)} optionType="default"><Radio value="a">الف</Radio><Radio value="b">ب</Radio></Radio.Group>`,
    `<Radio.Group optionType="button" options={["a", "b"]} />`,
    `<Radio.Group>{v}</Radio.Group>`,
    `<Slider marks={{ 0: "صفر", 50: "نیم", 100: "صد" }} />`,
    `<Slider marks={{ a: "x" }} />`,
  ].join("\n")));
});

test("antd: فرزندهای سبک قدیم (TabPane، Panel، Step)، Breadcrumb، Card actions، Descriptions", () => {
  run("antd", comp(`import { Tabs, Collapse, Steps, Breadcrumb, Card, Descriptions, Button } from "antd";`, [
    `<Tabs defaultActiveKey="1"><Tabs.TabPane tab="یک" key="1">الف</Tabs.TabPane><Tabs.TabPane tab="دو" key="2" disabled>ب</Tabs.TabPane></Tabs>`,
    `<Collapse><Collapse.Panel header="یک" key="1">الف</Collapse.Panel></Collapse>`,
    `<Steps current={1}><Steps.Step title="یک" description="الف" /><Steps.Step title="دو" /></Steps>`,
    `<Breadcrumb><Breadcrumb.Item href="/">خانه</Breadcrumb.Item><Breadcrumb.Item><a href="/x">x</a></Breadcrumb.Item><Breadcrumb.Item>صفحه</Breadcrumb.Item></Breadcrumb>`,
    `<Breadcrumb separator="/" items={[{ title: "خانه" }]}><Breadcrumb.Item>x</Breadcrumb.Item></Breadcrumb>`,
    `<Breadcrumb separator="-"><div /></Breadcrumb>`,
    `<Card title="عنوان" actions={[<Button key="a">الف</Button>, "متن"]}>بدنه</Card>`,
    `<Descriptions title="مشخصات" items={[{ key: "1", label: "نام", children: "علی" }, { key: "2", label: "سن", children: "۳۰", span: 2 }]} />`,
    `<Descriptions items={[{ key: "1", label: "نام", children: "علی" }]} />`,
    `<Descriptions title="x"><Descriptions.Item label="نام">علی</Descriptions.Item></Descriptions>`,
  ].join("\n")));
});

test("antd: Radio.Group با options و onChange دو بار، Select جستجودار و چندتایی، Segmented", () => {
  const r = run("antd", comp(`import { Radio, Select, Segmented } from "antd";`, [
    `<Radio.Group aria-label="جنس" value={v} onChange={(e) => { setV(e.target.value); console.log(e.target.value); }}><Radio value="a">الف</Radio></Radio.Group>`,
    `<Radio.Group aria-label="x" options={["a", { label: "ب", value: "b" }]} />`,
    `<Radio.Group aria-label="x" options={v} />`,
    `<Radio.Group aria-label="x" optionType="button" />`,
    `<Select showSearch size="large" options={[{ value: "a", label: "الف" }]} />`,
    `<Select showSearch size="middle" aria-label="x" options={[{ value: "a", label: "الف" }]} onChange={(val) => setV(val)} />`,
    `<Select mode="multiple" aria-label="x" options={[{ value: "a", label: "الف" }]} onChange={(vals) => setV(vals)} />`,
    `<Segmented options={["الف", { label: "ب", value: "b" }]} />`,
    `<Segmented options={[{ label: "یک", value: 1 }]} />`,
  ].join("\n")));
  assert.match(r.code, /label="جنس"><KashiRadio value="a" label="الف" \/><\/RadioGroup>/);
  assert.match(r.code, /onChange=\{\(value\) => \{ setV\(value\); console\.log\(value\); \}\}/);
});

test("فیلد ایرانی: کد ملی و موبایل با helperText، error، size و allowClear", () => {
  run("mui", comp(`import TextField from "@mui/material/TextField";`, [
    `<TextField label="کد ملی" name="nationalId" helperText="۱۰ رقم" error={!!v} size="small" onChange={(e) => setV(e.target.value)} />`,
    `<TextField label="کد ملی" name="nationalId" size="large" />`,
    `<TextField label="کد ملی" name="nationalId" size={v} />`,
  ].join("\n")));
  run("antd", comp(`import { Input } from "antd";`, [
    `<Input placeholder="شماره موبایل" name="mobile" allowClear />`,
    `<Input placeholder="شماره موبایل" name="mobile" size="large" status="error" />`,
  ].join("\n")));
});

test("رویداد: نام پارامتر واسط با نامی در handler برخورد نمی‌کند", () => {
  const r = run("antd", `import { useState } from "react";\nimport dayjs from "dayjs";\nimport { DatePicker } from "antd";\n\nexport function C() {\n  const date = { set: (d: unknown) => d };\n  const [v] = useState<any>(null);\n  return <DatePicker value={v} onChange={date.set} />;\n}\n`);
  assert.match(r.code, /date_/);
});

test("message و notification: مقدار برگشتی و متد بی‌معادل گزارش می‌شوند", () => {
  const r = run("antd", `import { message, notification, Button } from "antd";\n\nexport function C() {\n  const hide = message.loading("صبر کنید");\n  notification.destroy();\n  message.success("ذخیره شد");\n  return <Button onClick={() => message.error("خطا")}>ok</Button>;\n}\n`);
  assert.ok(r.manual.some((m) => /message\.loading/.test(m.message)));
  assert.ok(r.manual.some((m) => /notification\.destroy/.test(m.message)));
});

test("آیکون‌های MUI، import از antd/es، و import چندخطی که بخشی از آن می‌ماند", () => {
  const r = run("mui", `import DeleteIcon from "@mui/icons-material/Delete";\nimport Button from "@mui/material/Button";\n\nexport const C = () => <Button startIcon={<DeleteIcon />}>حذف</Button>;\n`);
  assert.ok(r.manual.some((m) => m.rule === "icons"));
  const a = run("antd", `import DatePicker from "antd/es/date-picker";\nimport {\n  Button,\n  Mentions,\n} from "antd";\n\nexport const C = () => <><Button type="primary">ok</Button><Mentions /><DatePicker /></>;\n`);
  assert.match(a.code, /import \{\n  Mentions,\n\} from "antd";/);
});

test("DataGrid: interface ردیف با extends به type تبدیل می‌شود", () => {
  const r = run("mui", `import { DataGrid } from "@mui/x-data-grid";\n\ninterface Base { id: number }\ninterface Row extends Base { name: string }\nconst rows: Row[] = [];\n\nexport const C = () => <DataGrid rows={rows} columns={[{ field: "name", headerName: "نام" }]} />;\n`);
  assert.match(r.code, /type Row = Base & \{/);
});

test("antd: Popover با کلیک، Radio بیرون از گروه، عنصر تبدیل‌شده داخل Option و Radio", () => {
  const r = run("antd", comp(`import { Popover, Button, Radio, Form, Select, Tag } from "antd";`, [
    `<Popover trigger="click" content="متن"><Button>باز کن</Button></Popover>`,
    `<Popover trigger="click" content="متن">دو<b>تا</b></Popover>`,
    `<Form.Item label="جنس"><Radio value="a">الف</Radio></Form.Item>`,
    `<Select value={v} onChange={setV}><Select.Option value="a"><Tag color="blue">الف</Tag></Select.Option></Select>`,
    `<Radio.Group aria-label="x"><Radio value="a"><Tag>الف</Tag></Radio></Radio.Group>`,
  ].join("\n")));
  assert.ok(r.manual.some((m) => /بیرون از Radio\.Group/.test(m.message)));
});

test("رویداد: نگاشت پارامتر، handler بیرونی با پارامتر بی‌استفاده، برخورد نام و سایه‌اندازی", () => {
  const r = run("antd", `import { useState } from "react";\nimport { Select } from "antd";\n\nfunction handleChange(value: string, option: unknown) { console.log(value, option); }\n\nexport function C() {\n  const [v, setV] = useState<any>(null);\n  const list = [1];\n  return (\n    <>\n      <Select mode="multiple" options={[{ value: "a", label: "الف" }]} onChange={(vals) => setV(vals)} />\n      <Select options={[{ value: "a", label: "الف" }]} onChange={handleChange} />\n      <Select showSearch options={[{ value: "a", label: "الف" }]} onChange={(x) => { const value = 1; setV(x + value); }} />\n      <Select showSearch options={[{ value: "a", label: "الف" }]} onChange={(x) => { setV(x); list.map((x) => x); }} />\n    </>\n  );\n}\n`);
  // پارامتر به نام کاشی (value) برمی‌گردد؛ اگر بدنه value دارد، value_ تا سایه نیفتد
  assert.match(r.code, /<MultiSelect [^\n]*onChange=\{\(value\) => setV\(value\)\}/);
  assert.match(r.code, /onChange=\{\(value_\) => \{ const value = 1; setV\(value_ \+ value\); \}\}/);
  // handler بیرونی که از «option» antd استفاده می‌کند خودکار تبدیل نمی‌شود
  assert.ok(r.manual.some((m) => /option/.test(m.message)));
});

test("فیلد ایرانی با regex: کد ملی و موبایل، با helperText، error، size و allowClear", () => {
  run("mui", comp(`import TextField from "@mui/material/TextField";`, [
    `<TextField label="کد ملی" inputProps={{ pattern: "\\\\d{10}" }} helperText="۱۰ رقم" error={!!v} size="small" onChange={(e) => setV(e.target.value)} />`,
    `<TextField label="کد ملی" inputProps={{ pattern: "\\\\d{10}" }} size="medium" />`,
    `<TextField label="کد ملی" inputProps={{ pattern: "\\\\d{10}" }} size={v} />`,
  ].join("\n")));
  run("antd", comp(`import { Input } from "antd";`, [
    `<Input placeholder="شماره موبایل" pattern="^09\\\\d{9}$" allowClear />`,
    `<Input placeholder="شماره موبایل" pattern="^09\\\\d{9}$" size="large" status="error" />`,
  ].join("\n")));
});

test("رویداد: handler بیرونی MUI Tabs که فقط پارامتر دوم (value) را می‌خواند", () => {
  const r = run("mui", `import { useState } from "react";\nimport { Tabs, Tab } from "@mui/material";\n\nexport function C() {\n  const [tab, setTab] = useState("a");\n  function handleTab(_event: unknown, value: string) { setTab(value); }\n  return (\n    <Tabs aria-label="بخش‌ها" value={tab} onChange={handleTab}>\n      <Tab value="a" label="یک" />\n      <Tab value="b" label="دو" />\n    </Tabs>\n  );\n}\n`);
  // رویداد اول را کاشی نمی‌دهد؛ جایش undefined می‌رود و مقدار در جای دوم
  assert.match(r.code, /onChange=\{\(value\) => handleTab\(undefined as never, value\)\}/);
});

test("antd Result: همهٔ statusها، پیش‌فرض info و موارد دستی", () => {
  const r = run("antd", comp(`import { Result, Button } from "antd";`, [
    `<Result status="404" title="پیدا نشد" extra={<Button>خانه</Button>} />`,
    `<Result status={403} />`,
    `<Result title="بدون وضعیت" />`,
    `<Result status={v} />`,
    `<Result status="success"><p>جزئیات</p></Result>`,
  ].join("\n")));
  // تا وقتی Resultهای دستی هست، Result کاشی با نام دیگر import می‌شود
  assert.match(r.code, /Result as KashiResult/);
  assert.match(r.code, /<KashiResult status="404" title="پیدا نشد" actions=\{<Button variant="secondary">خانه<\/Button>\} \/>/);
  assert.match(r.code, /<KashiResult status="403" \/>/);
  assert.match(r.code, /<KashiResult title="بدون وضعیت" status="info" \/>/);
  assert.ok(r.manual.some((m) => /status پویا/.test(m.reason ?? m.message ?? JSON.stringify(m))), "status پویا دستی می‌ماند");
  assert.ok(r.manual.some((m) => /details/.test(m.reason ?? m.message ?? JSON.stringify(m))), "فرزند دستی می‌ماند");
});
