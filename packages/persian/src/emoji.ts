import { normalizeForSearch, persianMatch } from "./search.js";

export type EmojiCategory = "smileys" | "people" | "nature" | "food" | "activity" | "travel" | "objects" | "symbols" | "flags";

export interface EmojiItem {
  /** خود اموجی */
  emoji: string;
  /** نام فارسی، همان که صفحه‌خوان می‌خواند */
  name: string;
  /** نام انگلیسی کوتاه برای جستجو و زبان en */
  en: string;
  /** واژه‌های جستجوی دیگر (فارسی و انگلیسی) */
  keywords: string[];
  category: EmojiCategory;
}

// هر خط: اموجی|نام فارسی|نام انگلیسی|واژه‌های دیگر با فاصله (نیم‌فاصله داخل واژه می‌ماند)
const RAW: Record<EmojiCategory, string> = {
  smileys: `😀|خنده|grinning|شاد لبخند خوشحال smile
😃|خندهٔ بلند|smiley|شاد خوشحال happy
😄|خنده با چشم‌های خندان|smile|شاد خوشحال
😁|نیش‌باز|grin|خنده دندان
😆|قهقهه|laughing|خنده بلند
😅|خنده با عرق|sweat smile|خجالت آخیش
🤣|غش کردن از خنده|rofl|خنده زیاد
😂|اشک شوق|joy|خنده گریه
🙂|لبخند ملایم|slight smile|لبخند
🙃|وارونه|upside down|شوخی
😉|چشمک|wink|شوخی
😊|لبخند شرمگین|blush|خجالت مهربان
😇|فرشته|innocent|معصوم
🥰|عاشق|smiling hearts|دوست‌داشتن قلب عشق
😍|چشم‌های قلبی|heart eyes|عاشق عشق
🤩|ستاره‌زده|star struck|هیجان
😘|بوسه|kiss|بوس
😋|خوشمزه|yum|غذا
😛|زبان درازی|tongue|شوخی
😜|چشمک با زبان|winking tongue|شوخی دیوانه
🤪|دیوانه‌بازی|zany|شوخی
🤗|بغل|hug|آغوش
🤭|دست روی دهان|hand over mouth|ریز خنده
🤫|هیس|shush|ساکت
🤔|فکر|thinking|سؤال
🤐|دهان بسته|zipper mouth|سکوت راز
😐|بی‌حالت|neutral|معمولی
😑|بی‌تفاوت|expressionless|بی‌حوصله
😶|بی‌زبان|no mouth|سکوت
😏|پوزخند|smirk|طعنه
😒|بی‌حوصله|unamused|ناراضی
🙄|چشم چرخاندن|eye roll|کلافه
😬|اضطراب|grimace|معذب
😌|آسوده|relieved|آرامش
😔|غمگین و متفکر|pensive|ناراحت
😪|خواب‌آلود|sleepy|خسته
🤤|آب از لب‌ها|drool|اشتها
😴|خواب|sleeping|خسته
😷|ماسک|mask|بیمار
🤒|تب|thermometer|بیمار
🤕|زخمی|head bandage|درد
🤢|حالت تهوع|nauseated|حال بد
🤧|عطسه|sneeze|سرماخوردگی
🥵|گرما|hot|داغ عرق
🥶|سرما|cold|یخ
😵|گیج|dizzy|سرگیجه
🤯|شوکه|mind blown|انفجار ذهن
🥳|جشن|party|تولد شادی
😎|عینک آفتابی|cool|باحال
🤓|درس‌خوان|nerd|عینکی
😕|سردرگم|confused|گیج
😟|نگران|worried|اضطراب
🙁|کمی ناراحت|frown|غم
😮|تعجب|open mouth|وای
😲|حیرت|astonished|شگفت
😳|سرخ از خجالت|flushed|خجالت
🥺|التماس|pleading|لطفاً
😢|گریه|cry|اشک غم
😭|زار زدن|sob|گریه شدید
😱|جیغ از ترس|scream|ترس
😖|درمانده|confounded|ناراحتی
😞|ناامید|disappointed|غم
😓|عرق سرد|sweat|نگرانی
😩|خسته و کلافه|weary|خستگی
😤|عصبانی و مصمم|triumph|بخار
😡|خشمگین|rage|عصبانی
😠|اخم|angry|عصبانی
🤬|فحش|cursing|خشم
😈|شیطنت|smiling devil|شیطان
💀|جمجمه|skull|مرگ
💩|پی‌پی|poop|خنده
🤡|دلقک|clown|
👻|روح|ghost|هالووین
👽|آدم فضایی|alien|فضا
🤖|ربات|robot|ماشین هوش مصنوعی`,
  people: `👋|دست تکان دادن|wave|سلام خداحافظ
🤚|دست بالا|raised back of hand|
✋|دست باز|hand|ایست بس
👌|عالی|ok hand|اوکی خوب
🤌|انگشتان جمع|pinched fingers|
✌️|پیروزی|victory|صلح دو
🤞|انگشت‌های ضربدری|crossed fingers|شانس امید
🤟|دوستت دارم|love you gesture|
🤘|راک|rock|
👈|اشاره به چپ|point left|
👉|اشاره به راست|point right|
👆|اشاره به بالا|point up|
👇|اشاره به پایین|point down|
☝️|انگشت اشاره|index up|یک
👍|لایک|thumbs up|موافق خوب تأیید
👎|دیسلایک|thumbs down|مخالف بد
✊|مشت|fist|قدرت
👊|ضربهٔ مشت|punch|
👏|تشویق|clap|دست زدن آفرین
🙌|هورا|raised hands|جشن
👐|دست‌های باز|open hands|
🤲|دعا|palms up|نیایش
🤝|دست دادن|handshake|توافق همکاری
🙏|سپاس|folded hands|لطفاً ممنون دعا
✍️|نوشتن|writing|امضا
💪|بازو|muscle|قدرت ورزش
🧠|مغز|brain|فکر هوش
👀|چشم‌ها|eyes|نگاه دیدن
👁️|چشم|eye|
👄|لب|mouth|
👶|نوزاد|baby|بچه
🧒|کودک|child|بچه
👦|پسر|boy|
👧|دختر|girl|
🧑|آدم|person|
👨|مرد|man|
👩|زن|woman|
🧓|سالمند|older person|پیر
👴|پدربزرگ|old man|
👵|مادربزرگ|old woman|
👨‍💻|برنامه‌نویس مرد|man technologist|کامپیوتر
👩‍💻|برنامه‌نویس زن|woman technologist|کامپیوتر
👨‍⚕️|پزشک مرد|man doctor|دکتر
👩‍⚕️|پزشک زن|woman doctor|دکتر
👨‍🍳|آشپز|cook|
👮|پلیس|police|
🧑‍🎓|دانشجو|student|فارغ‌التحصیل
🧑‍🏫|معلم|teacher|استاد
🤷|نمی‌دانم|shrug|بی‌خیال
🤦|کف دست روی صورت|facepalm|ای بابا
🙋|دست بالا بردن|raising hand|سؤال
🙇|تعظیم|bow|ببخشید
💃|رقص زن|dancer|جشن
🕺|رقص مرد|man dancing|جشن
👪|خانواده|family|
💑|زوج|couple|عشق
💍|حلقه|ring|ازدواج عقد نامزدی
👑|تاج|crown|پادشاه`,
  nature: `🐶|سگ|dog|حیوان
🐱|گربه|cat|حیوان
🐭|موش|mouse|
🐰|خرگوش|rabbit|
🦊|روباه|fox|
🐻|خرس|bear|
🐼|پاندا|panda|
🐯|ببر|tiger|
🦁|شیر|lion|
🐮|گاو|cow|
🐑|گوسفند|sheep|قربانی
🐐|بز|goat|
🐔|مرغ|chicken|
🐣|جوجه|chick|
🐦|پرنده|bird|
🕊️|کبوتر|dove|صلح
🦅|عقاب|eagle|
🦉|جغد|owl|
🐟|ماهی|fish|سفرهٔ هفت‌سین
🐠|ماهی قرمز|tropical fish|عید نوروز
🐢|لاک‌پشت|turtle|
🐍|مار|snake|
🦋|پروانه|butterfly|
🐝|زنبور|bee|عسل
🐞|کفشدوزک|ladybug|
🐪|شتر|camel|کویر
🌸|شکوفه|cherry blossom|بهار
🌹|گل رز|rose|گل محمدی عشق
🌷|لاله|tulip|گل
🌻|آفتابگردان|sunflower|گل
🌼|گل|blossom|
🌱|جوانه|seedling|سبزه
🌿|گیاه|herb|
🍀|شبدر|clover|شانس
🌳|درخت|tree|
🌲|کاج|evergreen|
🌵|کاکتوس|cactus|کویر
🍂|برگ پاییزی|fallen leaf|پاییز
🍁|برگ افرا|maple|پاییز
☀️|خورشید|sun|آفتاب
🌙|ماه|moon|شب هلال
⭐|ستاره|star|
🌟|ستارهٔ درخشان|glowing star|
☁️|ابر|cloud|
🌧️|باران|rain|بارانی
⛈️|طوفان|storm|رعد
❄️|برف|snowflake|زمستان
☃️|آدم‌برفی|snowman|زمستان
🌈|رنگین‌کمان|rainbow|
🔥|آتش|fire|داغ چهارشنبه‌سوری
💧|قطره|droplet|آب
🌊|موج|wave|دریا`,
  food: `🍎|سیب|apple|میوه سیب سرخ
🍏|سیب سبز|green apple|میوه
🍐|گلابی|pear|
🍊|پرتقال|orange|نارنگی
🍋|لیمو|lemon|ترش
🍌|موز|banana|
🍉|هندوانه|watermelon|یلدا تابستان
🍇|انگور|grapes|
🍓|توت‌فرنگی|strawberry|
🍒|گیلاس|cherries|آلبالو
🍑|هلو|peach|
🥭|انبه|mango|
🍍|آناناس|pineapple|
🥝|کیوی|kiwi|
🍅|گوجه|tomato|
🍆|بادمجان|eggplant|
🥕|هویج|carrot|
🌽|ذرت|corn|بلال
🥒|خیار|cucumber|
🥬|سبزی|leafy green|سبزی‌خوردن
🧄|سیر|garlic|سیر ترشی
🧅|پیاز|onion|
🥔|سیب‌زمینی|potato|
🍞|نان|bread|نان سنگک
🥖|نان باگت|baguette|
🧀|پنیر|cheese|صبحانه
🥚|تخم‌مرغ|egg|
🍳|نیمرو|cooking|صبحانه
🍗|ران مرغ|poultry leg|
🍖|گوشت|meat|کباب
🍔|همبرگر|burger|فست‌فود
🍟|سیب‌زمینی سرخ‌کرده|fries|
🍕|پیتزا|pizza|
🌭|هات‌داگ|hot dog|ساندویچ
🥪|ساندویچ|sandwich|
🌯|رپ|burrito|
🍝|ماکارونی|spaghetti|پاستا
🍚|برنج|rice|پلو چلو
🍛|خورش و برنج|curry|قورمه‌سبزی
🍲|آش|stew|آبگوشت
🥗|سالاد|salad|
🍦|بستنی قیفی|ice cream|
🍰|کیک|cake|
🎂|کیک تولد|birthday cake|تولد
🍪|کلوچه|cookie|شیرینی
🍫|شکلات|chocolate|
🍬|آب‌نبات|candy|شیرینی
🍯|عسل|honey|
🥛|شیر|milk|
☕|چای و قهوه|hot beverage|چای قهوه
🍵|چای|tea|استکان
🧃|آبمیوه|juice|
🥤|نوشابه|soft drink|
🧊|یخ|ice|
🥄|قاشق|spoon|
🍽️|بشقاب|plate|غذا`,
  activity: `⚽|فوتبال|soccer|توپ ورزش
🏀|بسکتبال|basketball|
🏐|والیبال|volleyball|
🎾|تنیس|tennis|
🏓|پینگ‌پنگ|ping pong|
🥊|بوکس|boxing|
🤼|کشتی|wrestling|
🏋️|وزنه‌برداری|weight lifting|
🚴|دوچرخه‌سواری|cycling|
🏊|شنا|swimming|
🧗|کوهنوردی|climbing|کوه
⛷️|اسکی|skier|
🏆|جام|trophy|قهرمان
🥇|مدال طلا|gold medal|اول
🥈|مدال نقره|silver medal|دوم
🥉|مدال برنز|bronze medal|سوم
🎯|هدف|target|دارت
🎮|بازی ویدیویی|video game|
🎲|تاس|dice|منچ
♟️|شطرنج|chess|
🧩|پازل|puzzle|
🎨|نقاشی|art|رنگ
🎭|تئاتر|theater|نمایش
🎬|فیلم|clapper|سینما
🎤|میکروفون|microphone|آواز
🎧|هدفون|headphone|موسیقی
🎵|نت موسیقی|music note|آهنگ
🎸|گیتار|guitar|
🥁|طبل|drum|دف
🎻|ویولن|violin|کمانچه
🎉|جشن|party popper|تبریک تولد
🎊|کاغذرنگی|confetti|جشن
🎁|کادو|gift|هدیه عیدی
🎈|بادکنک|balloon|تولد
🧨|ترقه|firecracker|چهارشنبه‌سوری`,
  travel: `🚗|خودرو|car|ماشین
🚕|تاکسی|taxi|
🚌|اتوبوس|bus|
🚑|آمبولانس|ambulance|
🚒|آتش‌نشانی|fire engine|
🚓|ماشین پلیس|police car|
🏍️|موتورسیکلت|motorcycle|موتور
🚲|دوچرخه|bicycle|
🛴|اسکوتر|scooter|
🚇|مترو|metro|
🚆|قطار|train|
✈️|هواپیما|airplane|پرواز سفر
🚀|موشک|rocket|پرتاب
🚢|کشتی|ship|
⛵|قایق|sailboat|
🗺️|نقشه|map|
🧭|قطب‌نما|compass|
🏔️|کوه برفی|mountain|دماوند
🏕️|کمپ|camping|
🏖️|ساحل|beach|دریا
🏜️|کویر|desert|بیابان
🏙️|شهر|city|
🏠|خانه|house|
🏢|ساختمان اداری|office|
🏥|بیمارستان|hospital|
🏦|بانک|bank|
🏫|مدرسه|school|
🕌|مسجد|mosque|
⛲|فواره|fountain|
🌃|شب شهر|night|
⏰|ساعت زنگ‌دار|alarm clock|زمان
⌛|ساعت شنی|hourglass|زمان انتظار
📍|نشانگر مکان|pin|مکان آدرس
⛽|پمپ بنزین|fuel|`,
  objects: `📱|موبایل|mobile|گوشی تلفن
💻|لپ‌تاپ|laptop|کامپیوتر
🖥️|کامپیوتر|desktop|
⌨️|صفحه‌کلید|keyboard|کیبورد
🖱️|ماوس|mouse|
🖨️|چاپگر|printer|پرینتر
📷|دوربین|camera|عکس
🎥|دوربین فیلم‌برداری|movie camera|
📺|تلویزیون|tv|
📞|تلفن|telephone|
🔋|باتری|battery|شارژ
🔌|دوشاخه|plug|برق
💡|لامپ|bulb|ایده فکر
🔦|چراغ‌قوه|flashlight|
📚|کتاب‌ها|books|مطالعه درس
📖|کتاب باز|book|
📝|یادداشت|memo|نوشتن
✏️|مداد|pencil|
🖊️|خودکار|pen|
📎|گیره|paperclip|پیوست
📌|پونز|pushpin|سنجاق
✂️|قیچی|scissors|
🗂️|پوشه‌ها|dividers|
📁|پوشه|folder|
📅|تقویم|calendar|تاریخ
📈|نمودار صعودی|chart up|رشد
📉|نمودار نزولی|chart down|کاهش
📊|نمودار میله‌ای|bar chart|آمار
📦|بسته|package|سفارش ارسال
✉️|نامه|envelope|ایمیل
📧|ایمیل|email|
📢|بلندگو|loudspeaker|اطلاعیه
🔔|زنگ|bell|اعلان
🔒|قفل|lock|امنیت
🔑|کلید|key|رمز
🔧|آچار|wrench|تعمیر
🔨|چکش|hammer|
🧰|جعبه‌ابزار|toolbox|
💰|کیسهٔ پول|money bag|پول
💵|اسکناس|banknote|پول
💳|کارت بانکی|credit card|کارت پرداخت
🧾|رسید|receipt|فاکتور
🛒|سبد خرید|cart|خرید
🛍️|کیسهٔ خرید|shopping bags|خرید
💊|قرص|pill|دارو
🩺|گوشی پزشکی|stethoscope|دکتر
⚙️|چرخ‌دنده|gear|تنظیمات
🧪|آزمایش|test tube|
🕯️|شمع|candle|
🪞|آینه|mirror|هفت‌سین
🗝️|کلید قدیمی|old key|`,
  symbols: `❤️|قلب قرمز|red heart|عشق دوست‌داشتن
🧡|قلب نارنجی|orange heart|
💛|قلب زرد|yellow heart|
💚|قلب سبز|green heart|
💙|قلب آبی|blue heart|
💜|قلب بنفش|purple heart|
🖤|قلب سیاه|black heart|
🤍|قلب سفید|white heart|
💔|قلب شکسته|broken heart|غم
💕|دو قلب|two hearts|عشق
💯|صد|hundred|کامل عالی
✅|تیک سبز|check mark button|درست انجام شد تأیید
✔️|تیک|check mark|درست
❌|ضربدر|cross mark|غلط اشتباه حذف
⭕|دایره|circle|
❗|علامت تعجب|exclamation|مهم هشدار
❓|علامت سؤال|question|سؤال
⚠️|هشدار|warning|خطر
⛔|ورود ممنوع|no entry|ممنوع
🚫|ممنوع|prohibited|
♻️|بازیافت|recycle|
✨|درخشش|sparkles|جدید جادو
💥|انفجار|collision|
💬|حباب گفتگو|speech balloon|پیام نظر
💭|فکر|thought balloon|
🔴|دایرهٔ قرمز|red circle|
🟢|دایرهٔ سبز|green circle|
🔵|دایرهٔ آبی|blue circle|
🟡|دایرهٔ زرد|yellow circle|
➕|بعلاوه|plus|اضافه
➖|منها|minus|
➗|تقسیم|divide|
✖️|ضرب|multiply|
🔝|بالا|top|
🆕|جدید|new|
🆓|رایگان|free|
🔟|ده|ten|
#️⃣|شماره|hash|
▶️|پخش|play|
⏸️|توقف|pause|
⏹️|ایست|stop|
🔁|تکرار|repeat|
🔀|درهم|shuffle|
⬆️|پیکان بالا|up arrow|
⬇️|پیکان پایین|down arrow|
⬅️|پیکان چپ|left arrow|
➡️|پیکان راست|right arrow|`,
  flags: `🇮🇷|پرچم ایران|iran flag|ایران
🏳️|پرچم سفید|white flag|
🏴|پرچم سیاه|black flag|
🏁|پرچم شطرنجی|checkered flag|پایان مسابقه
🚩|پرچم قرمز|red flag|
🇦🇫|پرچم افغانستان|afghanistan flag|
🇹🇯|پرچم تاجیکستان|tajikistan flag|
🇹🇷|پرچم ترکیه|turkey flag|
🇦🇪|پرچم امارات|uae flag|
🇮🇶|پرچم عراق|iraq flag|
🇩🇪|پرچم آلمان|germany flag|
🇬🇧|پرچم بریتانیا|uk flag|انگلیس
🇺🇸|پرچم آمریکا|usa flag|
🇨🇦|پرچم کانادا|canada flag|
🇫🇷|پرچم فرانسه|france flag|
🇯🇵|پرچم ژاپن|japan flag|
🇨🇳|پرچم چین|china flag|`,
};

let cache: EmojiItem[] | null = null;

/** همهٔ اموجی‌ها با نام و واژه‌های فارسی، به ترتیب دسته‌ها */
export function emojiList(): EmojiItem[] {
  if (cache) return cache;
  cache = [];
  for (const category of Object.keys(RAW) as EmojiCategory[]) {
    for (const line of RAW[category].split("\n")) {
      const [emoji, name, en, words = ""] = line.split("|");
      if (!emoji) continue;
      cache.push({ emoji, name, en, keywords: words.split(" ").filter(Boolean), category });
    }
  }
  return cache;
}

export const EMOJI_CATEGORIES: EmojiCategory[] = ["smileys", "people", "nature", "food", "activity", "travel", "objects", "symbols", "flags"];

/**
 * جستجوی اموجی با نام و واژه‌های فارسی یا انگلیسی؛ «ي» و «ك» عربی، نیم‌فاصله و اعراب مهم نیستند.
 * نتیجه به ترتیب نزدیکی است (شروع نام، شروع واژه، بعد هر جای متن).
 */
export function searchEmoji(query: string, list: EmojiItem[] = emojiList()): EmojiItem[] {
  const q = normalizeForSearch((query ?? "").trim());
  if (!q) return list;
  const scored: [EmojiItem, number][] = [];
  for (const it of list) {
    const score = Math.max(persianMatch(q, it.name), persianMatch(q, it.en), ...it.keywords.map((k) => persianMatch(q, k) * 0.9));
    if (score > 0) scored.push([it, score]);
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([it]) => it);
}
