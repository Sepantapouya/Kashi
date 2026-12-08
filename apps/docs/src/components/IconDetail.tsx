// صفحهٔ هر آیکون: شبکهٔ طراحی، اندازه‌ها، ضخامت دلخواه، دانلود و کد استفاده
import { useEffect, useRef, useState } from "react";
import { Badge, CopyButton, Slider, Tab, TabList, TabPanel, Tabs } from "@kashi-ui/react";
import type { IconName, IconVariant } from "@kashi-ui/icons";
// هیچ import ایستایی از کاتالوگ آیکون‌ها نباشد؛ این جزیره روی ~۱۴ هزار صفحه بار می‌شود (توضیح در lib/iconRender)
import { svgFromBody } from "../lib/iconRender";
import { Icon } from "./LiteIcon";
import { VariantPicker, fa, useVariant } from "./iconShared";
import "../styles/icons.css";

/** دادهٔ همین یک آیکون که صفحهٔ Astro در زمان بیلد می‌سازد */
export interface IconData { body: string; title: string; component: string; keywords: string[]; directional?: boolean; category: string; core: boolean }

function Art({ name, body, size, stroke, variant }: { name: string; body: string; size: number; stroke: number; variant: IconVariant }) {
  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: svgFromBody(name, body, { size, strokeWidth: stroke, variant, idPrefix: `a${size}-${name}` }) }} />;
}

function Code({ code }: { code: string }) {
  return (
    <div className="ib-code">
      <pre dir="ltr"><code>{code}</code></pre>
      <CopyButton value={code} size="xs" variant="tertiary" iconOnly />
    </div>
  );
}

export interface IconMotion { svg: string; description: string }

function replayMotion(box: HTMLElement | null) {
  const svg = box?.querySelector("svg");
  if (!svg) return;
  svg.removeAttribute("data-motion-play");
  svg.getBoundingClientRect();
  svg.setAttribute("data-motion-play", "");
}

/** ردیف «موشن»: آیکونی که حرکتش ساخته شده پخش می‌شود؛ بقیه «به زودی» */
function MotionRow({ motion }: { motion: IconMotion | null }) {
  const stage = useRef<HTMLSpanElement>(null);
  useEffect(() => replayMotion(stage.current), [motion]);
  if (!motion) {
    return (
      <div className="ib-motion ib-motion--soon">
        <span className="ib-motion__label">موشن</span>
        <p className="ib-motion__text">حرکت این آیکون هنوز ساخته نشده و به زودی اضافه می‌شود. <a href="/docs/icons/animated/">آیکون‌هایی که تا امروز موشن گرفته‌اند</a></p>
        <Badge size="sm" tone="brand">به زودی</Badge>
      </div>
    );
  }
  return (
    <div className="ib-motion">
      <span
        ref={stage}
        className="ib-motion__stage"
        aria-hidden="true"
        onPointerEnter={() => replayMotion(stage.current)}
        dangerouslySetInnerHTML={{ __html: motion.svg.replace("<svg ", '<svg data-motion-preview="" ') }}
      />
      <div className="ib-motion__body">
        <span className="ib-motion__label">موشن</span>
        <p className="ib-motion__text">{motion.description}</p>
      </div>
      <div className="ib-motion__actions">
        <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={() => replayMotion(stage.current)}>پخش دوباره</button>
        <CopyButton value={motion.svg} size="sm" labels={{ copy: "کپی SVG متحرک", copied: "کپی شد" }} />
        <a className="k-btn k-btn--tertiary k-btn--sm" href="/docs/icons/animated/">استودیوی حرکت</a>
      </div>
    </div>
  );
}

export function IconDetail({ name, icon, motion = null }: { name: IconName; icon: IconData; motion?: IconMotion | null }) {
  const codeId = "code-" + name;
  const [stroke, setStroke] = useState(1);
  const [variant, setVariant] = useVariant();
  const vp = variant === "light" ? "" : ` variant="${variant}"`;
  const core = icon.core;
  const sw = (stroke === 1.5 ? "" : ` strokeWidth={${stroke}}`) + vp;
  const svgCode = svgFromBody(name, icon.body, { size: 24, strokeWidth: stroke, variant, idPrefix: codeId });

  return (
    <div className="ib-detail">
      <div className="ib-inspect">
        <div className="ib-stage" aria-hidden="true">
          <Art name={name} body={icon.body} size={160} stroke={stroke} variant={variant} />
        </div>
        <div className="ib-meta">
          <div className="ib-meta__tags">
            <Badge size="sm">{icon.category}</Badge>
            <Badge size="sm" tone="brand"><span dir="ltr">{icon.component}</span></Badge>
            {core ? <Badge size="sm" tone="success">پرکاربرد</Badge> : <Badge size="sm">مجموعهٔ کامل</Badge>}
            {icon.directional && <Badge tone="warning" size="sm">جهت‌دار</Badge>}
          </div>
          <VariantPicker value={variant} onChange={setVariant} />
          <Slider label="ضخامت خط" min={1} max={2.25} step={0.25} value={stroke} onChange={setStroke} showValue format={fa} />
          <div className="ib-sizes" aria-label="اندازه‌ها">
            {[16, 20, 24, 32, 48].map((s) => (
              <figure key={s}>
                <Art name={name} body={icon.body} size={s} stroke={stroke} variant={variant} />
                <figcaption>{fa(s)}</figcaption>
              </figure>
            ))}
          </div>
          {icon.keywords.length > 0 && <p className="ib-meta__keys"><span>کلیدواژه‌ها:</span> {icon.keywords.join("، ")}</p>}
          <div className="ib-actions">
            <CopyButton value={svgCode} size="sm" labels={{ copy: "کپی SVG", copied: "کپی شد" }} />
            <CopyButton value={`<${icon.component}${sw} />`} size="sm" labels={{ copy: "کپی JSX", copied: "کپی شد" }} />
            <a className="k-btn k-btn--secondary k-btn--sm" href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`} download={`${name}${variant === "light" ? "" : `-${variant}`}.svg`}>
              <Icon name="download" />دانلود SVG
            </a>
          </div>
        </div>
      </div>
      <MotionRow motion={motion} />
      {icon.directional && (
        <p className="ib-note">در رابط راست‌به‌چپ «بعدی» به چپ اشاره می‌کند؛ اگر طرح شما دوجهته است، با <code dir="ltr">mirror</code> قرینه‌اش کنید.</p>
      )}
      <Tabs defaultValue="react" size="sm">
        <TabList aria-label="نحوهٔ استفاده">
          <Tab value="react">React</Tab>
          <Tab value="html">HTML</Tab>
          <Tab value="sprite">اسپرایت</Tab>
          <Tab value="js">JavaScript</Tab>
          <Tab value="figma">فیگما</Tab>
        </TabList>
        <TabPanel value="react"><Code code={`import { ${icon.component} } from "@kashi-ui/icons/react";\n\n<${icon.component}${sw} />\n<${icon.component} size={24} title="${icon.title}" />\n\n// یا با نام\nimport { Icon } from "@kashi-ui/icons/${core ? "core/" : ""}react";\n<Icon name="${name}"${vp} />${core ? "\n// core/react فقط پرکاربردها را دارد؛ باندل <Icon> حدود سه برابر سبک‌تر" : ""}`} /></TabPanel>
        <TabPanel value="html"><Code code={svgCode} /></TabPanel>
        <TabPanel value="sprite"><Code code={`<svg width="20" height="20" aria-hidden="true">\n  <use href="/sprite${variant === "light" ? "" : `-${variant}`}.svg#k-${name}${variant === "light" ? "" : `--${variant}`}" />\n</svg>\n\n<!-- فایل جدا: @kashi-ui/icons/svg/${variant === "light" ? "" : `${variant}/`}${name}.svg -->`} /></TabPanel>
        <TabPanel value="js"><Code code={`import { iconSvg } from "@kashi-ui/icons";\n\nel.innerHTML = iconSvg("${name}", { size: 24${stroke === 1.5 ? "" : `, strokeWidth: ${stroke}`}${variant === "light" ? "" : `, variant: "${variant}"`} });`} /></TabPanel>
        <TabPanel value="figma"><Code code={`Icon / ${icon.category} / ${name}`} /></TabPanel>
      </Tabs>
    </div>
  );
}
