# 🎬 زاهي فيلم · Zahi Film

أفلام قصيرة عربية **مصنوعة بالكود بالكامل**، بدون أي نموذج فيديو: طبقات ورق مقصوص داخل علبة مضاءة، وكاميرا تتحرك بعمق حقيقي، وإضاءة وظلال، وخط عربي من اليمين لليسار. تكتب فكرتك، وتسجّل صوتك، وClaude يخرج الفيلم.

من **زاهي ستوديو** · مجاني ومفتوح المصدر (MIT).

## مثال

[![فوانيس رمضان](docs/ramadan-demo.jpg)](docs/ramadan-demo.mp4)

إعلان عروض رمضان لمتجر وهمي، ٢١ ثانية، مصنوع بالكامل من `films/ramadan-demo/film.json`.

## الأساليب

| الأسلوب | وش فيه | يناسب |
|---|---|---|
| 🌙 **فوانيس رمضان** (`ramadan`) | هلال مخرّم ونجمة معلّقة، ومدينة بقباب ومآذن، وفوانيس بقباب ونوافذ مقوّسة تنزل وتنوّر على كلامك، وشعارك وصور منتجاتك في إطار ذهبي، ومشربية، وخط رقعة. ألوان: `night` و`royal` و`dusk` | تهنئة رمضان والعيد، وعروض المواسم |

## وش يقدر يسوي

| المشهد | وش يطلع |
|---|---|
| `open` و`line` | عنوان بخط الرقعة أو الكوفي ينكتب على كلامك، وسطور تطلع من ورق |
| `lanterns` | فوانيس تنزل وتنوّر مع كل كلمة مهمة |
| `product` | صورة منتجك في إطار ذهبي، ومع `"cutout": "auto"` تنشال الخلفية والمنتج يطلع من إطاره |
| `gallery` | ٣ صور معلّقة والكاميرا تمر عليها من اليمين لليسار |
| `counter` | عداد ورقي يدوّر الأرقام العربية: خصم، طلبات، أيام |
| `phone` | جوال ورقي تنزل عليه إشعارات الطلبات أو رسائل محادثة |
| `cta` | شعارك وحسابك في الختام |

ومع كل حركة مؤثر صوتي (ورق، جرس، إشعار، تكّات) ينحط تلقائيًا. كل الأصوات مصنوعة من الصفر ومجانية. شوف فيلم المثال: `node render.mjs films/showcase`.

أساليب جديدة تنضاف مع كل إصدار. اقتراحك؟ أرسله للبوت [@zahiskillsbot](https://t.me/zahiskillsbot).

## التثبيت في Claude Code

```
/plugin marketplace add kumoosta/zahi-film
/plugin install zahi-film@zahi-film
```

بعدها قل لـClaude مثلًا: «سو لي فيديو رمضاني لمتجري بصوتي».

**يحتاج على جهازك:** Node 20 أو أحدث، وffmpeg. والرندر أسرع بكثير مع كرت شاشة.

## الاستخدام بدون Claude

```
git clone https://github.com/kumoosta/zahi-film
cd zahi-film
npm run setup
node render.mjs films/ramadan-demo
```

كل فيلم مجلد فيه `film.json` (المشاهد والنصوص والتوقيت) و`voice.wav` (اختياري). الشرح الكامل في [`plugin/skills/zahi-film/SKILL.md`](plugin/skills/zahi-film/SKILL.md).

| الأمر | وش يسوي |
|---|---|
| `node render.mjs films/<اسم>` | الفيلم كامل بالصوت |
| `node render.mjs films/<اسم> --preview` | معاينة سريعة |
| `node core/render/still.mjs films/<اسم> 1 5 9 --size 1080x1920` | صور من لحظات معينة |
| `node tools/pauses.mjs voice.wav --lines 6` | بداية كل سطر في تسجيلك |

## الشكر

محرك الرندر وطبقات الورق مبنية على كود [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT). التفاصيل والتراخيص في [`NOTICE.md`](NOTICE.md).

---

📢 [قناة زاهي](https://t.me/zahiskills) · 🤖 [@zahiskillsbot](https://t.me/zahiskillsbot) · 🧰 [مكتبة مهارات زاهي](https://github.com/kumoosta/zahi-skills)

𝕏 [@zahiskills](https://x.com/zahiskills) · 🎵 [تيك توك @zahiskills](https://www.tiktok.com/@zahiskills)
