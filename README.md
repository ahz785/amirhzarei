# amirhzarei.ir

سایت شخصی (رزومه و نمونه‌کار)، دو زبانه (انگلیسی `/` و فارسی `/fa/`)، بدون فریم‌ورک و بدون سرور.

## ساختار

```
index.html, work/, services/, contact/    صفحه‌های انگلیسی (خروجی build)
fa/...                                    همان صفحه‌ها به فارسی
404.html  sitemap.xml  robots.txt         خروجی build
CNAME                                     دامنه برای GitHub Pages
css/style.css                             تمام استایل‌ها (روشن/تاریک، چپ‌به‌راست/راست‌به‌چپ)
js/main.js                                مانیتور ضربان، پیانو، شطرنج، ویجت‌ها، کلمه‌ی روز، تم، فرم تماس
fonts/  images/ (images/work = اسکرین‌شات نمونه‌کارها)
src/content/en.mjs, fa.mjs                متن‌ها   <-- همین‌ها را ویرایش کن
src/content/chess.mjs                     معمای شطرنج
src/content/words.mjs                     کلمه‌های روز (انگلیسی/آلمانی/اسپانیایی)
src/build.mjs                             سازنده‌ی صفحه‌ها
```

## تغییر متن‌ها

1. متن را در `src/content/en.mjs` و `src/content/fa.mjs` عوض کن.
2. در ریشه‌ی پروژه بزن: `node src/build.mjs`
3. همه‌ی صفحه‌ها، sitemap و robots دوباره ساخته می‌شوند.

## ویجت‌ها، تقویم و حریم خصوصی

- تقویم فرمول ۱، بازی‌های بارسا و والیبال از فایل `data/calendar.json` می‌آید و موقع build داخل صفحه‌ی اصلی گذاشته می‌شود؛ پس هیچ درخواست بیرونی و هیچ مشکل فیلتری ندارد. ساعت‌ها به وقت مرورگر بازدیدکننده نمایش داده می‌شوند و اگر رویداد بعدی نباشد، آخرین رویداد یا خبر نمایش داده می‌شود.
- برای به‌روزرسانی: `node scripts/update-calendar.mjs` و بعد `node src/build.mjs`. فایل `.github/workflows/update-calendar.yml` این کار را هر روز روی GitHub انجام می‌دهد (برای بارسا یک توکن رایگان از football-data.org را با نام `FOOTBALL_DATA_TOKEN` در Settings ← Secrets بگذار). این اسکریپت و workflow از داخل سندباکس من قابل آزمایش نبود؛ اگر خطا داد، فایل json را دستی ویرایش کن.
- معمای شطرنج از `src/content/chess.mjs` و کلمه‌ی روز از `src/content/words.mjs` می‌آید؛ هر دو بدون درخواست بیرونی داخل صفحه قرار می‌گیرند.
- فقط کارت گیت‌هاب موقع باز شدن صفحه از `api.github.com` داده می‌گیرد (نتیجه یک ساعت در مرورگر ذخیره می‌شود). اگر در دسترس نباشد پیام خطا نشان می‌دهد و بقیه‌ی سایت کار می‌کند.
- انتخاب تم و زبان فقط در `localStorage` مرورگر خود بازدیدکننده می‌ماند.
- آنالیتیکس با Umami (`cloud.umami.is`) روی همه‌ی صفحه‌ها، از جمله `404.html`، فعال است و از سمت `src/build.mjs` تزریق می‌شود.

## انتشار روی GitHub Pages و دامنه‌ی amirhzarei.ir

1. یک ریپوی public بساز، مثلاً `ahz785/amirhzarei`، و همه‌ی فایل‌ها را push کن.
2. GitHub: Settings ← Pages ← Source: `Deploy from a branch`، شاخه‌ی `main` و پوشه‌ی `/ (root)`.
3. همان‌جا Custom domain را `amirhzarei.ir` بگذار (فایل `CNAME` از قبل هست).
4. در پنل DNS دامنه (جایی که دامنه را خریدی یا NS را به آن داده‌ای) این رکوردها را بساز:

| نوع | نام | مقدار |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | ahz785.github.io |

5. بعد از چند دقیقه تا چند ساعت، در Settings ← Pages گزینه‌ی `Enforce HTTPS` فعال می‌شود. تیکش را بزن.

اگر دامنه‌ی `.ir` هنوز فعال نشده، اول باید در پنل نیک (nic.ir) فعال شود و سرور نام (NS) دلخواه ثبت شود. تا آن موقع سایت از `https://ahz785.github.io/amirhzarei/` هم کار می‌کند، چون همه‌ی مسیرها نسبی‌اند.

## امضای زیر سایت‌های مشتری‌ها

```html
<a href="https://amirhzarei.ir" target="_blank" rel="noopener">طراحی‌شده توسط امیرحسین زارعی</a>
```

نسخه‌ی انگلیسی: `Designed by <a href="https://amirhzarei.ir" rel="noopener">Amirhossein Zarei</a>`

## تصویر کاور / اشتراک‌گذاری (og:image)

- `images/repo-cover.webp` (1280×640، سبک) هم کاور گیت‌هاب است و هم `og:image` / `twitter:image` همه‌ی صفحه‌ها (از `src/build.mjs` تزریق می‌شود).
- برای ساختن دوباره‌اش `src/repo-cover.html` را در مرورگر باز کن (پنجره 1280×640) و اسکرین‌شات بگیر، بعد با ffmpeg/هر ابزار دیگر به webp تبدیل کن:
  `ffmpeg -i cover.png -c:v libwebp -quality 88 images/repo-cover.webp`
- `images/apple-touch-icon.png` از `src/icon.html` ساخته می‌شود.
