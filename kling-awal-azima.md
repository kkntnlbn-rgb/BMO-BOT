# حزمة إعلان "أول عزيمة" على Kling

إعلان كوميدي خليجي مدته حوالي ٦٠ ثانية، بدون أي صوت كلام. الحوار يظهر ترجمة على الشاشة، ومعه موسيقى خفيفة.
المتجر في الإعلان خيالي: تطبيق توصيل اسمه **"سُفرة"**، ولونه أخضر غامق مع برتقالي.

---

## الإعدادات العامة في Kling

| الإعداد | القيمة |
|---|---|
| المقاس | **9:16** للتيك توك، أو 16:9 لو تبيه عرضي |
| المدة | **5 ثواني** لكل لقطة، إلا إذا مكتوب غير كذا |
| الوضع | **Professional / High Quality** |
| الصوت | **مقفل.** إذا الموديل فيه Native Audio، طفّه |
| الطريقة | **Image to Video**: كل لقطة تبدأ من صورة، وهذا السر في ثبات الوجوه |

**Negative prompt.** حطه في كل لقطة:
```
text, letters, subtitles, watermark, logo, distorted face, face morphing, extra fingers, deformed hands, cartoon, anime, 3d render, blurry, flicker, low quality, oversaturated
```

**ستايل ثابت.** ألصقه في آخر كل برومبت:
```
cinematic Gulf TV commercial, shot on ARRI Alexa, 35mm anamorphic lens, warm tungsten practical lighting, shallow depth of field, soft film grain, realistic skin texture, natural colors
```

---

## الخطوة 1: صور الشخصيات المرجعية

ولّدها في **Kling AI → Image**، أو في Nano Banana من Gemini. اختر أفضل صورة لكل شخصية واحفظها.
بعدها ارفعها في Kling كـ **Element / Reference** في كل لقطة تظهر فيها الشخصية.

### سعود، العريس
```
Character reference sheet, front view and 3/4 view, plain light grey background. Saudi man, 29 years old, slim build, warm light-brown skin, short neat black beard and thin mustache, expressive dark eyes, slightly anxious friendly smile. Wearing a crisp white thobe and a white ghutra folded neatly on his head without agal, and a cooking apron with thin red and white stripes. Photorealistic, studio lighting, 85mm portrait.
```

### نورة، الزوجة
```
Character reference sheet, front view and 3/4 view, plain light grey background. Saudi woman, 26 years old, elegant, soft features, light makeup, confident knowing half-smile. Wearing a deep burgundy embroidered jalabiya with gold thread and a matching burgundy hijab wrapped neatly. Photorealistic, studio lighting, 85mm portrait.
```

### أبو نورة، الحمو
```
Character reference sheet, front view and 3/4 view, plain light grey background. Saudi man, 62 years old, short grey beard, thin gold-rim glasses, serious but kind face. Wearing a white thobe, red and white checkered shemagh with black agal, and a black bisht with gold trim. Photorealistic, studio lighting, 85mm portrait.
```

### أم نورة، الحماة
```
Character reference sheet, front view and 3/4 view, plain light grey background. Saudi woman, 58 years old, warm face, slight smile lines, wearing a black abaya with subtle embroidery and a black hijab, small gold earrings. Photorealistic, studio lighting, 85mm portrait.
```

### المندوب
```
Character reference sheet, front view and 3/4 view, plain light grey background. Delivery rider, 30 years old, short beard, friendly energetic face. Wearing a dark green polo shirt with orange collar trim, dark green cap, black pants, carrying a large orange insulated food delivery bag. No text or logos on clothes. Photorealistic, studio lighting.
```

---

## الخطوة 2: اللقطات

لكل لقطة تسوي شيين:
- **(أ) صورة البداية:** ولّدها بـ Image مع رفع الشخصية كـ Reference.
- **(ب) برومبت الحركة:** حطه في Image to Video على نفس الصورة.

لا تنسى تلصق الستايل الثابت في آخر كل برومبت.

---

### لقطة 1: التقديم (5 ث)
**(أ) الصورة:**
```
Saud standing in a modern Saudi villa kitchen at evening, wearing his white thobe, white ghutra and striped apron, holding a big wooden spoon, a huge silver cooking pot on the stove behind him, bags of rice and spices on the marble counter. Medium close-up, he looks into the camera with overconfident pride.
```
**(ب) الحركة:**
```
Slow push-in towards Saud. He raises the wooden spoon proudly and nods at the camera with a confident smirk, subtle natural mouth movement as if speaking. Steam rises gently from the pot.
```

### لقطة 2: البيت والعنوان (4 ث)
**(أ) الصورة:**
```
Exterior of a beige two-storey Saudi villa at night, warm string lights along the walls, palm tree by the gate, two cars parked outside, cinematic wide shot, empty space in the center for a title.
```
**(ب) الحركة:**
```
Slow cinematic drone push-in towards the villa, string lights twinkling softly, a car slowly passes in the foreground street.
```

### لقطة 3: نورة تشكّك (5 ث)
**(أ) الصورة:**
```
Noura leaning on the kitchen doorframe with arms crossed, wearing her burgundy jalabiya and hijab, looking at Saud off-camera with a skeptical half-smile, warm kitchen light on her face, medium shot.
```
**(ب) الحركة:**
```
Noura raises one eyebrow slowly and tilts her head, subtle natural mouth movement as if asking a question, static camera with very slight handheld feel.
```

### لقطة 4: سعود الواثق (5 ث)
**(أ) الصورة:**
```
Close-up of Saud in the kitchen holding a smartphone to his ear with one hand and the wooden spoon in the other, confident grin, the big pot steaming behind him.
```
**(ب) الحركة:**
```
Saud waves the wooden spoon dismissively toward off-camera Noura while nodding to the phone call, confident grin, subtle mouth movement as if speaking, gentle steam movement.
```

### لقطة 5: الكارثة، الجزء الأول (5 ث)
**(أ) الصورة:**
```
Close-up of a big silver cooking pot on a gas stove, rice foaming and boiling over the edges, thick white steam, kitchen in warm light.
```
**(ب) الحركة:**
```
The rice boils over aggressively, foam spilling down the sides of the pot, steam bursting upward, quick handheld camera shake.
```

### لقطة 6: الكارثة، الجزء الثاني (5 ث)
**(أ) الصورة:**
```
Saud in the kitchen filled with grey smoke, panicked expression, holding his white ghutra in his hand, smoke detector on the ceiling blinking red, medium shot.
```
**(ب) الحركة:**
```
Saud frantically fans the smoke toward the ceiling smoke detector using his white ghutra, coughing, eyes wide in panic, smoke swirling, comedic energy, handheld camera.
```

### لقطة 7: جرس الباب (5 ث)
**(أ) الصورة:**
```
Saud standing frozen in the smoky kitchen holding a burnt black pot lid, face covered with a little soot, looking slowly toward the camera, medium close-up, comedic deadpan.
```
**(ب) الحركة:**
```
Saud slowly turns his head from the burnt pot to stare directly into the camera in complete silence, deadpan expression, slow push-in, smoke drifting.
```

### لقطة 8: الجوال (4 ث)
**(أ) الصورة:**
```
Extreme close-up of a man's hand in a white thobe sleeve holding a smartphone, the screen glowing plain dark green with no text, kitchen blurred in the background.
```
**(ب) الحركة:**
```
His thumb taps the phone screen quickly twice, the screen glow pulses softly, shallow depth of field, slight handheld movement.
```
> شاشة الجوال تطلع فاضية. واجهة تطبيق "سُفرة" وزر "اطلب الحين" تحطهم فوقها في CapCut.

### لقطة 9: سباق مع الوقت (5 ث)
**(أ) الصورة:**
```
Saudi residential street at night, the delivery rider in dark green polo and cap running toward the camera carrying an orange insulated bag, villa walls with string lights on the side, wide shot.
```
**(ب) الحركة:**
```
The delivery rider runs fast toward the camera with determination, the orange bag swinging, streetlights passing, dynamic tracking shot moving backward.
```

### لقطة 10: الحمو يوصل (4 ث)
**(أ) الصورة:**
```
Front gate of the beige villa at night, Abu Noura in white thobe, red shemagh and black bisht walking toward the gate with Umm Noura beside him in black abaya, wide shot.
```
**(ب) الحركة:**
```
Abu Noura and Umm Noura walk slowly and calmly toward the villa gate, Abu Noura adjusts his bisht, camera slowly tracks sideways.
```

### لقطة 11: الباب الخلفي (5 ث)
**(أ) الصورة:**
```
Narrow back door of the villa at night, dim warm light, Saud with soot on his face peeking out of the door, the delivery rider handing him the orange bag, medium shot.
```
**(ب) الحركة:**
```
Saud quickly grabs the orange delivery bag, looks left and right nervously, then puts his finger to his lips telling the rider to keep it secret, subtle mouth movement, the rider nods and smiles.
```

### لقطة 12: المجلس (5 ث)
**(أ) الصورة:**
```
Elegant Saudi majlis with gold sofas and a crystal chandelier, a big tray of kabsa with chicken on a low table, Abu Noura sitting and holding a spoon of rice, Umm Noura beside him, Saud clean-faced in white thobe and ghutra sitting nervously opposite, medium wide shot.
```
**(ب) الحركة:**
```
Abu Noura tastes the rice slowly, pauses, then raises his eyebrows in impressed surprise and nods, subtle mouth movement as if speaking, Saud swallows nervously, slow push-in.
```

### لقطة 13: الغمزة (5 ث)
**(أ) الصورة:**
```
Close-up of Saud in the majlis smiling awkwardly, Noura standing behind the sofa in the background in her burgundy jalabiya, warm chandelier light.
```
**(ب) الحركة:**
```
Saud glances back at Noura, Noura gives him a slow playful wink and a small smile, Saud exhales in relief and smiles, rack focus from Saud to Noura.
```

### لقطة 14: الختام (4 ث)
**(أ) الصورة:**
```
Wide shot of the majlis, everyone laughing around the tray of kabsa, warm golden light, the orange delivery bag hidden behind the door in the foreground left.
```
**(ب) الحركة:**
```
Everyone laughs and eats together warmly, slow camera pull-back revealing the hidden orange delivery bag behind the door in the foreground.
```

---

## الخطوة 3: التركيب في CapCut

1. رتّب اللقطات من 1 إلى 14 وقصّ أي ثانية زايدة. المجموع يطلع تقريباً ٦٥ ثانية.
2. **الترجمة:** خط عربي عريض (مثل Cairo Bold أو Tajawal Bold)، أبيض بحدود سوداء، أسفل الشاشة.
3. **العنوان والكلمات المهمة:** أصفر كبير بخط عريض.
4. **الموسيقى:** من مكتبة CapCut. اختر قطعة كوميدية خفيفة تتسارع في لقطات الكارثة (5–7)، وبعدها قطعة دافية في النهاية.
5. **مؤثرات:** صوت إنذار الحريق (لقطة 6)، وجرس الباب (لقطة 7)، و"وووش" عند الجوال (لقطة 8). تلقاها كلها في CapCut.

### نصوص الترجمة

| لقطة | النص على الشاشة |
|---|---|
| 1 | هذا سعود… متزوج من أسبوعين |
| 1 | وأهل زوجته جايين العشا الليلة |
| 2 | **أول عزيمة** (عنوان أصفر كبير بالنص) |
| 3 | متأكد ما تبي نطلب؟ |
| 4 | أمي علّمتني الكبسة… بالتلفون |
| 5 | (بدون نص) |
| 6 | (بدون نص، صوت إنذار الحريق) |
| 7 | (جرس الباب)… |
| 8 | واجهة "سُفرة" + زر **اطلب الحين** + "التوصيل خلال ٢٠ دقيقة" |
| 9 | (بدون نص) |
| 10 | (بدون نص) |
| 11 | الله يسترك… لا تقول لأحد |
| 12 | ما شاء الله… من وين تعلمت؟ |
| 13 | …من أمي |
| 14 | **سُفرة… تستر عليك** (أصفر كبير) |
| النهاية | شعار سُفرة على خلفية خضراء غامقة لمدة ثانيتين |

---

## نصايح عشان يطلع بجودة المقطع الأصلي

- **لا تولّد فيديو من نص فقط.** دايماً ابدأ من صورة فيها الشخصية المرجعية. هذا اللي يخلي سعود نفس الوجه في كل اللقطات.
- إذا الوجه تغيّر في لقطة، **أعد توليد صورة البداية** بدل ما تعيد الفيديو، لأنها أرخص وأسرع.
- لو Kling عندك فيه **Multi-shot** (لقطات متعددة في توليد واحد)، تقدر تدمج اللقطات 5 و6 و7 في توليد واحد مدته ١٠ ثواني.
- لا تكتب أي نص داخل البرومبت عشان يطلع في الفيديو. كل النصوص والشعارات تتحط في CapCut.
