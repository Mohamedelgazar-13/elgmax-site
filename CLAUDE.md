# CLAUDE.md — موقع ELG MAX (elgmax-site)

> الـ repo ده **عام**: الملف ده مختصر عن قصد. ماتضيفش هنا ولا في أي ملف تفاصيل قاعدة البيانات أو الصلاحيات أو أي حاجة حساسة.

## البرنامج
موقع شركة ELG MAX على `elgmax.com` (`CNAME`، GitHub Pages): الصفحة الرئيسية `index.html` (الخدمات والعملاء والتواصل)، وكمان روابط كل برامج الشركة تحت `elgmax.com/<فولدر>/`.

## البنية
- `index.html` + `logo.png`, `icon.png`, `banner.jpg`: صفحة الشركة.
- `brand.js`: الهوية الموحّدة (لوجو ELG MAX، شاشة الافتتاح، علامة العين جنب كلمة السر). كل البرامج بتحمّله من jsDelivr (`@main`)، فأي تعديل فيه بيوصل لكل البرامج.
- فولدرات البرامج (`delta/`, `tarawy/`, `retail/`, `quickpack/`, ...): كل `index.html` يا إما:
  - صفحة iframe بتفتح الويب آب على Apps Script،
  - أو نسخة ثابتة كاملة من كود البرنامج (مولّدة)،
  - أو تحويل (`meta refresh`) لرابط تاني (مثلاً `xo/` و `try/` ← `beta/`، و `tabs/` ← الأساسي).
- `audio/queue/`: أصوات نداء الدور العربي (مولّدة، شوف `audio/queue/README.md`).

## البناء والنشر
- مفيش build للموقع نفسه: أي push على `main` = نشر مباشر على elgmax.com.
- `.github/workflows/sync-programs.yml` (كل 10 دقايق + يدوي): بيشغّل `.github/sync/sync.py` اللي بياخد آخر نسخة من `main` لكل برنامج في `.github/sync/programs.json`، يبنيها بأمر البناء بتاعها، ويكتبها في المسارات المذكورة، ويعمل commit وpush لو فيه تغيير. محتاج السر `PROGRAMS_READ_TOKEN`؛ من غيره المزامنة بتقف بتحذير.
- `.github/workflows/purge-cdn.yml`: لما `brand.js` أو الصور يتغيروا على `main`، بيمسح كاش jsDelivr علشان التحديث يظهر في البرامج خلال دقايق.

## روابط البرامج
| البرنامج (repo) | الروابط |
|---|---|
| quickpack-erp | `/quickpack/`, `/quickpack/beta/`, `/quickpack/xo/` (ثابتة بالمزامنة)؛ `/quickpack-reels/`, `/quickpack-reports/` (Apps Script) |
| sportx-items-erp | `/sportx/` (Apps Script)، `/sportx/beta/` (ثابتة بالمزامنة) |
| eltarawy-online-erp | `/tarawy/` (Apps Script)، `/tarawy/beta/` (مزامنة)، `/tarawy/xo/` ← beta |
| delta-erp | `/delta/` (Apps Script)، `/delta/beta/` (مزامنة)، `/delta/xo/` و `/delta/try/` ← beta، `/delta/tabs/` ← الأساسي |
| elhoda-erp | `/elhoda/` (Apps Script)، `/elhoda/beta/` (مزامنة)، `/elhoda/xo/` ← beta |
| retail-erp | `/retail/` (مزامنة — الرابط النهائي)، `/retail/beta/`, `/retail/xo/`, `/retail/gas/` ← `/retail/`، `/retail/prices/` و `/retail/mag/` صفحات للعملاء (Apps Script) |
| porto-analytics | `/porto/` و `/porto/beta/` (Apps Script، نشرين مختلفين) |
| croptech-erp | `/croptech/` (Apps Script)، `/croptech/xo/` ← الأساسي |
| khair-misr | `/khairmisr/` (Apps Script)، `/khairmisr/xo/` ← الأساسي |
| feasibility-group | `/feasibility/` (Apps Script) |
| poa-erp | `/poa/` (Apps Script) |
| edu-study-platform | `/edu/` (نسخة ثابتة — **يدوي**، مش في المزامنة)، `/edu/classic.html` (Apps Script) |
| elgmax-erp | `/xoxo/xo/` (نسخة ثابتة من الـ repo — **يدوي**) |
| (العسال) | `/elassal/` (نسخة ثابتة — يدوي، الـ repo بتاعها مش متاح هنا)، `/elassal/tabs/` ← الأساسي |
| taza-offers / taza-price-cards | `/taza-offers/`, `/taza-cards/` (Apps Script) — حسب ملاحظات المشروع اتدمجوا في retail؛ اتأكد من محمد قبل أي شغل كبير عليهم |

القاعدة: محمد عايز **كل** روابط البرنامج على آخر نسخة مع كل نشر. الصفحات اليدوية (edu، xoxo/xo، elassal) لازم تتحدّث بإيد مع نشر البرنامج بتاعها.

## الاختبارات
مفيش tests.

## قواعد ثابتة
- الشغل على branch وPR، ومفيش merge على main من غير موافقة محمد (الدمج على main = نشر).
- مفيش نشر، ولا مسح بيانات، ولا تشغيل SQL على Supabase، ولا تغيير بيانات حية من غير موافقة صريحة من محمد.
- لما محمد يقول «انشر»، النشر يوصل لكل روابط البرنامج.
- الرد على محمد بالعربي.
- ممنوع تكتب أسرار أو مفاتيح أو توكنات بقيمتها في الكود أو الملفات (الـ repo عام).
- ألوان ELG MAX موحّدة (ثيم «لبني في أبيض») ولوجو ELG MAX، ومايظهرش اسم عميل تاني جوه برنامج عميل.

## ملاحظات وفخاخ
- الصفحات اللي في `programs.json` (`*/beta/index.html`, `quickpack/*`, `retail/index.html`) **مولّدة**: ماتعدلهاش بإيدك هنا — عدّل الـ repo بتاع البرنامج، والمزامنة هتكتب فوق أي تعديل يدوي.
- برنامج جديد بنسخة ثابتة: ضيفه لـ `programs.json` (`repo`, `build`, `out`, `to`) بدل النسخ اليدوي.
- `brand.js` بيأثر على كل البرامج مرة واحدة — اختبره كويس قبل الدمج.
- المزامنة بتعمل push على `main` كل شوية: اعمل `git pull --rebase` قبل ما تكمل على branch قديم.
