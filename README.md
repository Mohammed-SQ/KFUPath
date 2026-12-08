<div align="center">

# KFUPath | مسار

### Your graduation journey, reimagined.
### رحلة تخرجك، بتجربة رقمية متكاملة.

**KFUPM · Batch 57 · GradXThon**

[Explore KFUPath | جرّب المنصة](https://mohammed-sq.github.io/KFUPath/)

<img src="assets/landing/hero-tower.webp" alt="KFUPM campus" width="100%">

</div>

## About the project | عن المشروع

KFUPath is a bilingual interactive graduation companion designed for graduates, guests and families at King Fahd University of Petroleum & Minerals (KFUPM). It brings ceremony preparation, campus navigation, transportation, invitations and post-ceremony guidance into one personalized digital experience.

<div dir="rtl">

مسار منصة رقمية تفاعلية تهدف إلى تسهيل رحلة التخرج في جامعة الملك فهد للبترول والمعادن، من الاستعداد للحفل وحتى لقاء العائلة بعد انتهائه. تجمع المنصة الإرشاد الشخصي والخرائط التفاعلية والتنقل والدعوات في تجربة واحدة سهلة الاستخدام، طُوّرت ضمن هاكاثون GradXThon للدفعة 57.

</div>

## The experience | التجربة

| Graduate journey — رحلة الخريج | Guest journey — رحلة الضيف |
| --- | --- |
| <img src="assets/landing/role-graduate.webp" width="420" alt="Graduate experience illustration"> | <img src="assets/landing/role-guest.webp" width="420" alt="Guest experience illustration"> |
| 11 interactive stations, from graduation readiness to memories. | Digital invitations, parking, shuttle guidance, entrances, seating and reunion. |
| 11 محطة تفاعلية من الاستعداد للتخرج إلى توثيق الذكريات. | دعوات رقمية وإرشاد للمواقف والحافلات والبوابات والجلوس واللقاء. |

## Interactive 3D campus | الحرم الجامعي ثلاثي الأبعاد

<img src="assets/landing/campus-3d.webp" alt="3D campus illustration" width="100%">

Explore a custom Blender campus model through interactive maps and animated journeys covering parking, shuttle stops, stadium entrances and college seating.

استكشف نموذج الحرم الجامعي ثلاثي الأبعاد عبر خرائط تفاعلية ومحاكاة مرئية للمواقف ومحطات الحافلات وبوابات الملعب ومقاعد الكليات.

## Key features | أبرز المميزات

| Feature | Description / الوصف |
| --- | --- |
| <img src="assets/landing/feat-smartpark.webp" width="220" alt="SmartPark illustration"> | **SmartPark** — Parking guidance and saved return routes.<br>إرشاد للمواقف وحفظ مسار العودة. |
| <img src="assets/landing/feat-shuttlesync.webp" width="220" alt="ShuttleSync illustration"> | **ShuttleSync** — Simulation of 54 shuttle buses with arrival countdowns.<br>محاكاة 54 حافلة مع عد تنازلي للوصول. |
| <img src="assets/landing/feat-smart-invites.webp" width="220" alt="Smart invitations illustration"> | **Smart Invites** — Personalized QR invitations and guest guidance.<br>دعوات رقمية مخصصة وإرشاد للضيوف. |
| <img src="assets/landing/feat-find-seat.webp" width="220" alt="Seating illustration"> | **Find My Seat** — Personalized college seating visualization.<br>عرض مرئي لموقع مقعد الخريج حسب الكلية. |
| <img src="assets/landing/feat-guest-radar.webp" width="220" alt="Reunion radar illustration"> | **Guest Radar** — Meeting-point and reunion guidance.<br>إرشاد لنقاط اللقاء بعد الحفل. |
| <img src="assets/landing/feat-my-moment.webp" width="220" alt="Graduation memories illustration"> | **My Moment** — Personalized graduation memories.<br>ذكريات تخرج مخصصة. |

The interface supports Arabic (RTL), English (LTR), accessible guidance and responsive layouts.

تدعم المنصة العربية والإنجليزية والتصميم المتجاوب والإرشاد الميسر.

## Technology | التقنيات

HTML · CSS · JavaScript · Three.js · WebGL · Blender · glTF/GLB · GitHub Pages

The shared 3D engine loads the campus model from `assets/kfupm_campus_map.glb`. Optional Firebase integration is intended for cross-device reunion location sharing and requires a configured, secured backend and participant consent.

## Getting started | التشغيل المحلي

```bash
git clone https://github.com/Mohammed-SQ/KFUPath.git
cd KFUPath
python3 -m http.server 8080
```

Open [localhost:8080](http://localhost:8080/). Serve over HTTP rather than opening the HTML file directly.

## Project team | فريق المشروع

| Developer | GitHub |
| --- | --- |
| Mohammed Alluqman — محمد اللقمان | [Mohammed-SQ](https://github.com/Mohammed-SQ) |
| Dhaiem Ajeebi | [GitHub contributor](https://github.com/Mohammed-SQ/KFUPath/graphs/contributors) |

## Project status | حالة المشروع

KFUPath is a GradXThon prototype, not an official university admission or navigation service. Parking occupancy, shuttle arrivals, seating illustrations and reunion radar may use simulated data. Live cross-device tracking requires additional configuration. Follow official university instructions on ceremony day.

مسار نموذج أولي للهاكاثون وليس خدمة دخول أو ملاحة رسمية للجامعة. بيانات المواقف والحافلات والمقاعد والرادار قد تكون محاكاة لأغراض العرض، وتتطلب مشاركة الموقع الحية إعدادات إضافية. تُتبع تعليمات الجامعة الرسمية يوم الحفل.

<div align="center">
<img src="assets/landing/ending-ceremony.webp" alt="Graduation ceremony illustration" width="100%">

**Built for GradXThon · KFUPM · Class of 57**

</div>
