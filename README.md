# 🎬 زاهي فيلم · Zahi Film

أفلام قصيرة عربية **مصنوعة بالكود بالكامل**، بدون أي نموذج فيديو: طبقات ورق مقصوص داخل علبة مضاءة، وكاميرا تتحرك بعمق حقيقي، وإضاءة وظلال، وخط عربي من اليمين لليسار. تكتب فكرتك، وتسجّل صوتك، وClaude يخرج الفيلم.

من **زاهي ستوديو** · مجاني ومفتوح المصدر (MIT).

## مثال

[![فوانيس رمضان](docs/ramadan-demo.jpg)](docs/ramadan-demo.mp4)

إعلان عروض رمضان لمتجر وهمي، ٢١ ثانية، مصنوع بالكامل من `films/ramadan-demo/film.json`.

## الأساليب

| الأسلوب | وش فيه | يناسب |
|---|---|---|
| 🌙 **فوانيس رمضان** (`ramadan`) | هلال ذهبي، ومدينة بقباب ومآذن، وفوانيس تنزل وتنوّر على كلامك، ومشربية، وخط رقعة | تهنئة رمضان والعيد، وعروض المواسم |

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
