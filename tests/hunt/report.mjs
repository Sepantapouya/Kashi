// گزارش خوانا از نتیجهٔ بخش‌ها؛ متن یافته‌ها در کد می‌آید تا @ و پیوند داخلشان در issue زنده نشود
const NAMES = { props: "دادهٔ خراب به React", elements: "وب کامپوننت‌ها", pages: "کلیک روی همهٔ صفحه‌ها" };
const code = (s) => `\`${String(s).replace(/`/g, "ˋ").replace(/\s+/g, " ")}\``;
const MAX = 60;

export function report(results, known, { seed, full }) {
  const all = results.flatMap((r) => r.findings.map((f) => ({ ...f, part: r.part })));
  const fresh = all.filter((f) => !(f.id in known)), broken = results.filter((r) => !r.enough).map((r) => r.part);
  const stale = full && !broken.length ? Object.keys(known).filter((id) => !all.some((f) => f.id === id)) : [];
  const out = [fresh.length ? `**${fresh.length.toLocaleString("fa-IR")} یافتهٔ تازه**` : broken.length ? "**شکار کامل اجرا نشد**" : "**یافتهٔ تازه‌ای نیست**", ""];
  if (broken.length) out.push(`⚠️ این بخش‌ها درست اجرا نشدند یا کمتر از حد انتظار بررسی کردند، پس نبودن یافته در آن‌ها معنایی ندارد: ${broken.map((p) => NAMES[p]).join("، ")}`, "");
  for (const r of results) {
    const list = fresh.filter((f) => f.part === r.part);
    out.push(`### ${NAMES[r.part]}`, "", `${Object.entries(r.stats).map(([k, v]) => `${v.toLocaleString("fa-IR")} ${k}`).join("، ") || "بدون نتیجه"} · ${(r.took ?? 0).toLocaleString("fa-IR")} ثانیه`, "");
    for (const f of list.slice(0, MAX)) {
      out.push(`- [ ] ${code(f.id)}`, `  - ${code(f.detail || "—")}`, `  - ${f.where.length > 1 ? `${f.where.length.toLocaleString("fa-IR")} جا: ` : ""}${f.where.slice(0, 4).map(code).join("، ")}`);
      const page = r.part === "pages" && f.where[0]?.split("@")[0];
      if (page) out.push(`  - تکرار: ${code(`npm run hunt -- --seed ${seed} --page ${page}`)}`);
    }
    if (list.length > MAX) out.push(`- و ${(list.length - MAX).toLocaleString("fa-IR")} مورد دیگر در فایل گزارش`);
    if (list.length) out.push("");
    if (r.shaky?.length) out.push(`<details><summary>${r.shaky.length.toLocaleString("fa-IR")} مورد فقط یک بار دیده شد و تکرار نشد</summary>`, "", ...r.shaky.slice(0, 20).map((f) => `- ${code(f.id)} ${code(f.where[0])}`), "", "</details>", "");
  }
  if (stale.length) out.push(`این‌ها دیگر دیده نمی‌شوند و می‌شود از \`known.json\` پاکشان کرد: ${stale.map(code).join("، ")}`, "");
  out.push(`شمارهٔ این شکار: \`${seed}\` (با همین شماره دوباره عین همین ترتیب اجرا می‌شود)`);
  return { fresh, broken, stale, markdown: out.join("\n").slice(0, 60_000) };
}
