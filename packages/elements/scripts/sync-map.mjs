// چند فایل یک منبع دارند (packages/react)؛ پیش از ساخت اینجا کپی می‌شوند تا دو نسخه از هم جدا نشوند:
// دادهٔ مرز استان‌ها و حساب فهرست مجازی (جای ردیف‌ها، اندازه‌گیری، ثابت ماندن اسکرول).
import { copyFileSync } from "node:fs";
copyFileSync("../react/src/iranMapData.ts", "src/iranMapData.ts");
copyFileSync("../react/src/virtual.ts", "src/virtual.ts");
