# Bộ câu lệnh vẽ ảnh — Tích Tiểu Thành Tiên (D-21)

Cập nhật 13/12/2026 · Người soạn: Claude (PM/BA) · Dùng cho: Gemini miễn phí (gemini.google.com, chọn "Create image")

## 1. Cách dùng (anh làm theo, không cần Claude)
1. Mở **một cuộc trò chuyện Gemini mới cho mỗi nhóm** (Nền, Ngoại trang, Khung, Thú cưng, Hộp mù). Dán **khối PHONG CÁCH CHUNG** trước, rồi lần lượt từng câu lệnh của nhóm đó. Cùng một cuộc trò chuyện thì ảnh đồng đều nét vẽ hơn.
2. Ngoại trang: bản **Nam** và bản **Nữ** vẽ ở **hai cuộc trò chuyện riêng**. Đã thử ngày 13/12: vẽ bản nữ ngay sau bản nam thì Gemini giữ nguyên dáng người nam. Câu lệnh bản nữ dưới đây đã tả đủ bộ đồ, không cần ảnh nam bên cạnh.
3. Ảnh chưa ưng: gõ thêm một câu sửa ngắn (ví dụ: "giữ nguyên, chỉ đổi tay áo dài hơn"), không vẽ lại từ đầu.
4. Tải ảnh về (nút tải trên ảnh) rồi **đổi tên đúng mã** ở cột "Tên file", bỏ hết vào thư mục `D:\TICH-LINH-THACH\anh-goc\`. Claude sẽ tự tách nền, nén WebP và đưa vào app.
5. Gemini miễn phí khoảng 20 ảnh/ngày: lô này ~22 ảnh, chia 2 ngày.

Không đưa vào câu lệnh: tên người thật, tên game/phim/truyện, logo. Không dán khóa, mật khẩu hay số tiền thật vào Gemini.

## 2. PHONG CÁCH CHUNG — CHIBI DỄ THƯƠNG (Sponsor chốt 13/12 16:26, thay bản bán tả thực)
```
You are the art director of a cute mobile xianxia (Chinese cultivation fantasy) game called Tich Tieu Thanh Tien. Art style for EVERY image in this chat: adorable chibi style, characters about 2.5 heads tall with big head, big sparkling expressive eyes, small rounded body and short limbs, soft cel shading with gentle gradients, clean smooth outlines, bright cheerful colours, high-quality mobile game sticker look. Palette: jade green #3FA38A main colour, rice-paper cream #F3EEE3, warm gold #D9A441 for treasures and glowing accents. Xianxia details: flowing robes, jade hairpins, glowing jade spirit stones, small floating sparkles. No text, no letters, no watermark, no logo. Original characters only, do not copy any existing game, anime or comic.
```
- Nền Động phủ: cảnh vật vẽ cùng nét chibi (bo tròn, màu tươi, ấm cúng), không có nhân vật.
- Thú cưng, khung, vật phẩm: cùng nét chibi, kiểu sticker.
- Câu chung ngoại trang đổi "Full-body character" thành "Full-body chibi character, happy confident pose".
- Ảnh mẫu đã chốt phong cách: Gemini, cuộc trò chuyện "Xianxia Chibi Male Cultivator" (Thanh Sam nam). Ảnh bán tả thực cũ để ở `anh-goc/_cu-ban-ta-thuc/`, không dùng.

## 3. Danh sách ảnh lô 1 (~22 ảnh)

### 3.1 Nền Động phủ — 4 ảnh, khổ ngang 16:9 (thay đổi theo cảnh giới)
| Tên file | Mở khi | Câu lệnh |
|---|---|---|
| `nen-luyen-khi.png`  | Luyện Khí | `Wide 16:9 background, no characters: a humble mountain cave dwelling at night, stone meditation platform in the centre, small pile of glowing jade spirit stones, faint jade mist, paper talismans on the walls, moonlight from the cave mouth. Leave the centre of the image empty for a character to be placed later.` |
| `nen-truc-co.png` | Trúc Cơ | `Wide 16:9 background, no characters: a bamboo-forest pavilion on a cliff at dusk, jade lanterns, a spirit-gathering array of glowing jade stones carved into the stone floor, mist over distant peaks. Centre left empty for a character.` |
| `nen-ket-dan.png` | Kết Đan | `Wide 16:9 background, no characters: a floating mountain peak above a sea of clouds under a full moon, ancient pine, a large circular golden-jade formation glowing on the ground, drifting spirit-stone crystals. Centre left empty for a character.` |
| `nen-nguyen-anh.png` | Nguyên Anh trở lên | `Wide 16:9 background, no characters: a celestial cloud palace with jade roofs and golden trims, waterfalls falling into clouds, an enormous glowing spirit-stone vein in the cliff, starry night sky. Centre left empty for a character.` |

### 3.2 Ngoại trang — 2 bộ × Nam/Nữ = 4 ảnh, khổ dọc 3:4, nền xám trơn (để Claude tách nền)
Câu chung cho mọi ảnh ngoại trang (dán trước câu lệnh từng bộ):
```
Full-body chibi character, standing, front three-quarter view, whole figure visible with margin, happy confident pose, hands visible, plain flat light-grey background (#BFBFBF) with no scenery and no shadow on the ground, portrait 3:4. Same face and body proportions for every outfit in this chat.
```
| Tên file | Bộ | Mở khi | Câu lệnh |
|---|---|---|---|
| `ngoai-trang-thanh-sam-nam.png` | Thanh Sam Nhập Môn  | Có sẵn khi tạo nhân vật | `A young male cultivator about 22 years old, black hair tied in a top knot with a simple jade hairpin, wearing plain jade-green and cream layered robes of an outer-sect disciple, cloth belt with a small pouch of glowing spirit stones.` |
| `ngoai-trang-thanh-sam-nu.png` | Thanh Sam Nhập Môn | Có sẵn | `A young woman cultivator about 22 years old, clearly feminine: soft oval face, delicate features, slender figure, long straight black hair flowing to her waist with a small half-up bun held by a simple jade hairpin. She wears plain jade-green and cream layered robes of an outer-sect disciple (cross-collar inner robe in cream, jade-green outer robe to the ankles, cream wide trousers, dark leather bracers, simple cloth boots), a cream cloth belt with a small pouch of glowing jade spirit stones at her hip.`  |
| `ngoai-trang-kim-lan-nam.png` | Kim Lân Tiên Bào | Đột phá Trúc Cơ, hoặc hộp mù | `The same young male cultivator, now wearing a refined ceremonial robe: deep ink-blue outer robe with gold scale-pattern embroidery, jade-green inner layer, wide sleeves, a gold-and-jade crown hairpiece, faint golden spirit light around the hem.` |
| `ngoai-trang-kim-lan-nu.png` | Kim Lân Tiên Bào | Đột phá Trúc Cơ, hoặc hộp mù | `A young woman cultivator about 22 years old, clearly feminine: soft oval face, delicate features, slender figure, long straight black hair to her waist with an elegant half-up bun held by a gold-and-jade hair ornament. She wears a refined ceremonial robe: deep ink-blue outer robe with gold scale-pattern embroidery, jade-green inner layer, wide flowing sleeves, cream sash, faint golden spirit light around the hem.` (cuộc trò chuyện riêng) |

### 3.3 Khung avatar — 6 ảnh, vuông 1:1, lõi giữa trống
Câu chung: `Square 1:1 ornamental circular avatar frame, ornate border only, the centre is an empty flat mid-grey circle, plain dark background, centred, symmetrical.`
| Tên file | Độ hiếm | Câu lệnh |
|---|---|---|
| `khung-truc-lam.png` | Phàm | `Simple frame made of green bamboo stalks and leaves.` |
| `khung-ngoc-boi.png` | Linh | `Frame of polished jade rings with small carved cloud motifs.` |
| `khung-van-mong.png` | Linh | `Frame of swirling white clouds and thin jade threads.` |
| `khung-kim-long.png` | Huyền | `Frame of a coiled golden dragon biting its tail, jade eyes, soft gold glow.` |
| `khung-hoa-sen.png` | Huyền | `Frame of blooming lotus petals in jade and gold, gentle glow.` |
| `khung-tinh-ha.png` | Thiên | `Frame of a swirling starry galaxy ring with golden runes and jade light, radiant.` |

### 3.4 Thú cưng — 4 ảnh, vuông 1:1, nền xám trơn
Câu chung: `Small adorable chibi spirit beast companion, sticker style, full body, sitting, centred, plain flat light-grey background (#BFBFBF), no shadow, square 1:1.`
| Tên file | Thú | Câu lệnh |
|---|---|---|
| `thu-ho-ly-ngoc.png` | Hồ Ly Ngọc | `A small white fox with three fluffy tails tipped in jade green, glowing jade eyes.` |
| `thu-kim-thiem.png`  | Kim Thiềm | `A chubby golden three-legged toad sitting on a pile of glowing jade spirit stones, a coin in its mouth — symbol of wealth.` |
| `thu-hac-tien.png` | Hạc Tiên | `A small red-crowned crane with white and ink-black feathers, faint jade aura.` |
| `thu-ky-lan-con.png` | Kỳ Lân Con | `A baby qilin with jade scales, small golden antlers and cloud-shaped mane, playful.` |

### 3.5 Hộp mù và vật phẩm — 4 ảnh, vuông 1:1
| Tên file | Câu lệnh |
|---|---|
| `hop-mu-dong.png` | `A closed treasure box made of dark wood with jade corners and a glowing seal talisman, plain dark background, centred, square.` |
| `hop-mu-mo.png` | `The same treasure box opening, bright golden-jade light and sparkles bursting out, plain dark background, centred, square.` |
| `linh-thach.png` | `A single cut spirit stone: translucent jade crystal with inner glow, plain dark background, centred, square, icon style.` |
| `diem-cong-hien.png` | `A round bronze-gold token coin with a cloud pattern and jade inlay, plain dark background, centred, square, icon style.` |

Tổng: 4 nền + 4 ngoại trang + 6 khung + 4 thú cưng + 4 vật phẩm = **22 ảnh**.

## 4. Lưu ý đã thấy khi vẽ mẫu (13/12/2026)
- Gemini bản miễn phí đóng dấu ngôi sao mờ ở góc dưới phải ảnh. Với ảnh nền xám (ngoại trang, thú cưng), dấu sẽ mất khi tách nền. Với ảnh nền Động phủ, Claude cắt bỏ góc đó hoặc phủ lớp tối lên.
- Đổi sang chibi nên vẽ lại đủ 22 ảnh; Thanh Sam nam đã có trong cuộc trò chuyện mẫu.

## 5. Claude xử lý sau khi có ảnh
- Tách nền (ngoại trang, thú cưng) trên máy ảo bằng công cụ miễn phí, nén WebP, đặt vào `public/assets/` hoặc `src/assets/images/` theo thẻ việc.
- Trang bị: lấy từ SIU (`D:\SIU-CHINESE-2.2\src\assets\images`), chỉ chọn và đổi tên, không vẽ mới.

## 6. Lô D-55 (27/12/2026) — nền và ngoại trang thêm
Vẽ trong Gemini (Nano Banana), chụp ảnh gốc bằng trình duyệt của Claude. Nền: một cuộc trò chuyện, câu đầu tả đủ phong cách, các câu sau "Tiếp cùng phong cách và bố cục: …". Ngoại trang: nam và nữ hai cuộc trò chuyện riêng; mỗi bộ vẽ dáng đứng rồi câu dáng thiền.
- Nền (câu đầu): `Vẽ ảnh NẰM NGANG tỉ lệ 16:9, phong cách tranh minh họa game tiên hiệp chibi anime, nét mềm, màu tươi, ánh sáng huyền ảo. Đây là NỀN ĐỘNG PHỦ ĐÀO HOA CỐC: thung lũng hoa đào hồng nở rộ lúc hoàng hôn, cánh hoa bay, suối nhỏ, cầu gỗ, đèn lồng. Ở giữa phía dưới là một BỆ ĐÁ TRÒN LỚN để ngồi thiền có vòng phù văn phát sáng vàng nhạt, chiếm khoảng 60% bề ngang. KHÔNG có nhân vật, không có chữ. Phần giữa bệ để trống vì sẽ đặt nhân vật chibi lên.` Ba nền sau đổi phần tả cảnh: cung điện băng + cực quang (Băng Tuyết Cung); núi lửa, dung nham, phượng hoàng lửa (Liệt Hỏa Phượng Sơn); đài ngọc giữa ngân hà, đảo nổi (Tinh Hà Đài).
- Ngoại trang (câu đầu): khối phong cách chibi mục 2 + câu chung mục 3.2 + tả nhân vật (nam: tóc búi, mắt nâu; nữ: tóc đen dài tới eo, búi nửa đầu) + tả bộ đồ. Bộ: `Xich Diem Phuong Y` — áo đỏ thắm thêu lông phượng vàng, lớp trong kem, đai vàng ngọc đỏ, trâm phượng vàng, tia lửa nhỏ; `Bang Ngoc Han Y` — áo lam băng hoa văn tinh thể sương, cổ và cổ tay lông trắng, đai bạc mặt ngọc bông tuyết, trâm bạc băng tinh, bông tuyết nhỏ.
- Dáng thiền: `Same character, same face and exactly the same outfit, now sitting cross-legged in meditation (lotus pose), facing the viewer, eyes gently closed, peaceful smile, hands resting on the knees with palms up, whole figure visible with margin, plain flat light-grey background (#BFBFBF), no shadow, portrait 3:4.`
- Lưu ý: một lần Gemini treo hơn 2 phút ở câu dài; bấm dừng rồi gửi câu ngắn hơn là được.

## 7. Lô D-56 (27/12/2026) — ngoại trang ngầu và khí bay lượn
- Ngoại trang: như mục 6 nhưng câu chung thêm `NO particles, NO sparkles, NO smoke and NO effects around the character` (để tách nền sạch; khí do app vẽ). Mỗi bộ ghi một dáng đứng riêng: Huyet Sat Ma Ton — nam đưa tay tụ lực, tay kia sau lưng, áo choàng bay; nữ chống hông cầm quạt đen viền đỏ. Loi Dinh Chien Than — nam thế đứng chiến đấu cầm kích lưỡi sét; nữ giơ kiếm sét chéo trên đầu. Thanh Long Kiem De — nam rút kiếm ngọc qua vai, tay kia kiếm chỉ; nữ múa kiếm, một chân nhấc nhẹ.
- Bản nữ ngồi thiền: câu "sitting cross-legged… spread on the ground" bị Gemini từ chối; dùng `sitting peacefully in a meditation pose with her legs folded and fully covered by her long skirt, eyes closed, gentle smile, both hands resting on her knees`.
- Khí: `Game VFX sprite for a xianxia mobile game: glowing swirling qi energy ribbons spiralling upward around an EMPTY centre… Colour: pure white and very pale cyan only. Background: PURE SOLID BLACK` và bản thứ hai `a much WIDER and looser vortex, the ribbons sweep around the OUTER edges in big elliptical loops… middle third stays almost completely black`. Claude đổi nền đen thành trong suốt rồi nhuộm 6 màu.
- (D-56c) Kiếm ý: `Game VFX sprite… ONE single glowing spectral flying sword made of pure sword-qi light, a slim straight Chinese jian sword pointing straight UP… Pure white and very pale cyan only, PURE SOLID BLACK background, tall portrait 1:2`. Thương ý: `ONE surging spear-qi lance shooting straight UP — a long narrow vertical streak of bright light shaped like a spear thrust… comet-like motion trail`. Lông hạc: `ONE single elegant white crane feather, softly glowing at the edges`. Claude đổi nền đen thành trong suốt rồi nhuộm màu.
- (D-56d) Hỏa diễm: `ONE single stylized magical flame tongue rising upward, tall and slender with a curling flickering tip, glowing yellow-white hot core fading to bright orange and red edges… PURE SOLID BLACK background, tall portrait 1:2`. Băng tinh: `ONE single floating magical ice crystal shard, an elongated faceted hexagonal crystal pointing up with a few smaller crystal shards attached at its base, translucent pale blue and white…`. Giữ màu gốc, đổi nền đen thành trong suốt.
- (D-56e) Hào quang sau lưng, cùng khung câu lệnh: `Game VFX sprite… a circular SWORD ARRAY halo (kiem tran) seen from the front — twelve slim translucent spectral jian swords… arranged evenly in a perfect circle like the rays of a sun, all pointing OUTWARD… connected by a thin glowing ring and faint rune circle… The CENTRE of the circle is EMPTY and dark… PURE SOLID BLACK background, square 1:1`. Các bản sau đổi phần giữa: SPEAR-QI burst halo (tám tia thương khí nhọn tỏa ra), PHOENIX FIRE halo (vòng lửa cong như lông đuôi phượng, đủ màu lửa), FROST halo (vòng tinh thể băng và hoa tuyết như vương miện băng).

## 8. Lô D-57/57c (28/12/2026) — đổi dáng cho khỏi trùng

Vẽ tiếp trong chính cuộc trò chuyện Gemini đã vẽ bộ đồ (để giữ nguyên bộ đồ và mặt), câu mẫu: `Please redraw the <mô tả bộ đồ> from this chat (exactly the same outfit, same face), standing with a completely NEW pose: <dáng>. Plain flat light-grey background (#BFBFBF), no effects, no shadow, whole figure visible with margin, portrait 3:4.` Dáng đã dùng: Băng Ngọc nữ ôm viên ngọc hoa tuyết trước cằm, nghiêng đầu; Huyết Sát nữ khoanh tay, roi lụa đỏ cuộn ở eo (không cầm quạt); Lôi Đình nữ cầm kích sấm vàng chống đất, tay kia chống hông (không cầm kiếm). Dáng thiền nữ: `sitting peacefully in a meditation pose with her legs folded and fully covered by her long skirt…` (câu "cross-legged" bị Gemini từ chối).

## 9. Lô D-59 (28/12/2026) — hào quang Linh Thú

Vẽ trong một cuộc trò chuyện Gemini mới, ảnh vuông 1024, nền đen; Claude xóa dấu sao, đổi nền đen thành trong suốt (alpha theo độ sáng), thu 384px.
- Linh: `Generate an image: a game VFX sprite for a JADE-GREEN spirit-beast aura (Chinese xianxia style, soft painterly anime game art)… a flat elliptical jade cloud platform at the bottom with small lotus leaves and curling auspicious clouds; rising from it, two translucent green wind ribbons spiral upward in a loose open arc around an EMPTY centre… PURE SOLID BLACK background, no text, no creature, no frame, square 1:1.`
- Huyền: `…same size and layout, but for a higher rank: a DEEP BLUE and VIOLET mystic aura… an elliptical glowing magic array circle on the ground… a large thin crescent-moon arc of starlight… crystal shards and twinkling four-point stars…`
- Phàm: `Now the LOWEST rank… a warm EARTHY amber-gold aura… a small flat ellipse of soft glowing dust and a few grass tufts and pebbles… a faint, thin, low circle of drifting golden dust motes…`

## 10. Lô D-62 (29/12/2026) — màn khai mở Thiên phẩm, Thần phẩm

Vẽ trong một cuộc trò chuyện Gemini, ảnh vuông (cột sáng dọc 9:16), nền đen; Claude xóa dấu sao, đổi nền đen thành trong suốt (alpha theo độ sáng), thu 512px. File ở `public/assets/ngoai-hinh/than-pham/`.
- Thiên — pháp trận (`phap-tran.webp`): `Generate an image: a game VFX sprite, a divine GOLDEN xianxia magic sigil seen from the front — concentric rings of glowing gold runes, a radiant core, ornate celestial patterns… PURE SOLID BLACK background, no text, square 1:1.`
- Thiên — tia sáng (`tia-sang.webp`): `Third VFX sprite, same style, square 1:1: a radiant explosion burst of divine light seen from the front — dozens of long sharp golden-white god rays radiating outward from an EMPTY bright centre, rainbow iridescent shimmer… PURE SOLID BLACK background.`
- Thiên — cột sáng (`cot-sang.webp`, dọc): `…a tall vertical pillar of holy golden light descending from swirling clouds onto a glowing magic circle on the ground, light ribbons spiralling around it… PURE SOLID BLACK background, portrait 9:16.`
- Thần — Hỗn Độn (`hon-don.webp`): `Now an even higher, SUPREME GOD rank, a completely different and more magnificent look, square 1:1, seen straight from the front: a cosmic CHAOS sigil — a round swirling galaxy vortex of seven-coloured rainbow light with a radiant white-gold core, surrounded by two thin counter-rotating rings of glowing celestial star-runes and tiny constellations… PURE SOLID BLACK background, no text, no characters.`
- Thần — song long (`song-long.webp`): `One more for the same SUPREME GOD rank, square 1:1, front view: two majestic eastern celestial dragons made of pure flowing rainbow and white-gold light, chasing each other in a perfect circle, with a blazing prismatic seven-colour starburst exploding outward from the empty centre… Keep the centre empty… PURE SOLID BLACK background, no text.`
- Thần dùng lại cột sáng của Thiên, CSS đổi màu bảy sắc (hue-rotate).

## 11. Lô D-65 (29/12/2026) — 3 bảo hộp trang bị đồng bộ

Vẽ cả 3 trong một cuộc trò chuyện Gemini để giữ cùng kiểu; ảnh vuông, nền xanh đen giữ nguyên (không tách nền), Claude xóa dấu sao, thu 384px.
- Sơ cấp: `Generate an image: a game item icon for a mobile xianxia (Chinese cultivation) game, soft painterly anime game art, highly detailed. Subject: a LOW-TIER equipment treasure chest — a small square sandalwood box with dark reddish-brown wood grain, simple bronze corner fittings and a bronze lock plate with a jade bead, a red silk tassel, lid closed. Faint pale-green spirit qi wisps curling around it, a few tiny sparkles. Three-quarter view from slightly above, box centered, sitting on a small round stone platform with a faint glowing rune circle. Box fills about 70% of the frame. Background: plain very dark navy-black (#0e1018) with a soft vignette, no scenery. No text, no characters, square 1:1.`
- Trung cấp: `Perfect. Now the MID-TIER chest in EXACTLY the same style, camera angle, size, framing, platform shape and background, so the set matches: a square box carved from luminous white jade with pale blue veins, silver corner fittings engraved with cloud patterns, a silver lock plate with a sapphire, glowing light-blue ancient runes carved on the sides, a light-blue silk tassel. Around it: brighter cyan-blue spirit qi ribbons and more sparkles, the stone platform's rune circle glows blue and slightly brighter. Clearly more precious than the sandalwood one. No text, square 1:1.`
- Cao cấp: `Excellent. Now the HIGH-TIER chest, the most beautiful and magnificent of the three, again EXACTLY the same style, camera angle, box size, framing, platform shape and background so the set matches: a square box of radiant gold with deep purple-black lacquer panels, a golden Chinese dragon coiling around the box in relief, glowing gold runes, ruby and amethyst gems at the corners, a golden lock plate with a blazing pearl, a gold silk tassel. Lid slightly open with brilliant golden light beaming up from inside. Around it: swirling golden and violet spirit qi, golden god rays behind, many sparkles and tiny floating light particles; the stone platform becomes ornate gold-trimmed and its rune circle blazes gold. Clearly far more precious than the jade one. No text, square 1:1.`

## 12. Lô D-67 (29/12/2026) — tấm biển danh hiệu 6 bậc

Vẽ cả 6 trong một cuộc trò chuyện Gemini (ảnh ngang 16:9), nền đen; Claude tách nền (rembg isnet-general-use + độ sáng cho phần hào quang), xóa dấu sao, cắt sát, thu cao 120px.
- Phàm: `Generate an image: a UI asset for a mobile xianxia (Chinese cultivation) game, soft painterly anime game art, highly detailed. A single LONG THIN HORIZONTAL TITLE NAMEPLATE (like a game title badge / honor plaque) seen straight from the front, spanning almost the full width of a wide 16:9 landscape image, its height only about one sixth of its length, perfectly symmetrical left and right. Tier: LOWEST (Phàm) — a weathered dark-brown wooden plaque with simple carved edges and small iron rivets, plain round wooden end caps. The long MIDDLE BAND must be plain, flat and uniform along its whole length (text will be placed on it later); decoration only at the two ends. PURE SOLID BLACK background, no text, no letters.`
- Linh: `Good. Now the next tier, EXACTLY the same layout, size, proportions, front view and black background (a matching set): tier LINH — a polished green JADE plaque with a soft jade glow, thin silver-green rims, the two ends decorated with carved jade leaves and small curling vines, a tiny round jade bead at each end. Middle band plain and uniform. No text.`
- Huyền: `Next tier, same layout, size and black background: tier HUYỀN — a deep sapphire-blue and violet lacquer plaque with a faint starry shimmer, polished silver rims, the two ends shaped as ornate silver auspicious-cloud scrolls (ruyi clouds) with a small glowing blue crystal, a soft blue-violet glow around the edges. Middle band plain and uniform. No text.`
- Địa: `Next tier, same layout, size and black background: tier ĐỊA — a rich amethyst-purple and magenta plaque with rose-gold rims, the two ends shaped as elegant phoenix tail feathers fanning outward in pink and violet, a faceted pink gem at each end, glowing pink-violet light along the edges and a few sparkles. More luxurious than the blue one. Middle band plain and uniform. No text.`
- Thiên: `Next tier, same layout, size and black background: tier THIÊN — a radiant GOLD plaque with deep red-black lacquer inner band, heavy ornate gold rims, the two ends are golden Chinese dragon heads facing outward with flowing whiskers and golden auspicious clouds, red ruby eyes, warm golden glow and light sparkles around it. Majestic, far more precious than the purple one. Middle band plain and uniform. No text.`
- Thần: `The final and highest tier, same layout, size and black background: tier THẦN (supreme god rank) — a celestial plaque whose inner band is a deep cosmic galaxy of swirling iridescent rainbow nebula with tiny stars, rims of white-gold that shimmer with seven-colour prismatic light, the two ends are large radiant white-gold angelic/celestial wings spreading outward with rainbow-tinted feathers, a blazing white-gold sun disc with a halo at each end, prismatic light rays and stardust around it. Breathtaking, clearly the most divine of all six. Middle band uniform. No text.`

## 13. Lô D-68 (29/12/2026) — khí tràng tư chất Thiên cấp (thay bản cột sáng bị cắt)

Ảnh vuông, nền đen; Claude đổi nền đen thành trong suốt (alpha theo độ sáng), xóa dấu sao, cắt sát, cao 480px.
- `Generate an image: a game VFX sprite for a cultivation aura behind a meditating character (Chinese xianxia, soft painterly anime game art, highly detailed), HEAVEN rank (天级). Azure-blue, silver-white and pale gold palette. Composition, front view, square 1:1: a large half-ring arch of eight floating jade-white Bagua trigram tablets glowing azure, arranged in a wide semicircle above and around an EMPTY centre; inside the arch, softly swirling white-azure celestial clouds and thin crackling silver lightning arcs; a few drifting light feathers and star sparkles; at the bottom a soft flat elliptical cloud platform glowing azure. The centre and lower middle stay EMPTY and dark (a character will sit there). IMPORTANT: everything fully contained inside the frame with generous margins on all four sides, nothing touching or cut by the image edges, no beam going off the top. PURE SOLID BLACK background, no text, no character.`

## 14. Lô D-69 (29/12/2026) — huân chương 5 bậc, 28 biểu tượng thành tựu

Cùng một cuộc trò chuyện Gemini. Huân chương: ảnh ngang 16:9 có 5 chiếc, Claude tách từng chiếc, tách nền (rembg + độ sáng), 256px. Thành tựu: ảnh vuông lưới 3×3, Claude cắt từng ô, cắt tròn theo viền, 160px.
- Huân chương: `Generate an image: a set of FIVE game medals (honor medals / orders) for a mobile xianxia (Chinese cultivation) game, soft painterly anime game art, highly detailed, front view, wide 16:9 landscape image, the five medals in ONE HORIZONTAL ROW, evenly spaced, same size, each hanging from a short folded ribbon at the top, clear gaps between them, increasing in rarity and magnificence from left to right: 1) PHÀM — a simple bronze coin medal with a square hole and a red cord; 2) LINH — a carved green jade disc medal with leaf motifs and a green tassel ribbon; 3) HUYỀN — a silver eight-pointed star medal with a glowing sapphire centre and a blue-violet ribbon, soft blue glow; 4) ĐỊA — a rose-gold medal with an amethyst phoenix emblem and pink-violet ribbon, magenta glow and sparkles; 5) THIÊN — a radiant gold sunburst medal with a coiled golden dragon around a blazing ruby, crimson-and-gold ribbon, strong golden glow and light rays. PURE SOLID BLACK background, no text.`
- Lưới 1: `Beautiful. Now a set of ACHIEVEMENT ICONS in the same painterly xianxia style. Square 1:1 image containing an EXACT 3x3 GRID of nine round emblems, equal size, evenly spaced, each centred in its own cell with clear dark gaps between them. Every emblem has the SAME frame: a round dark teal-navy disc with an ornate thin gold rim; the subject is painted inside in gold, jade and warm glowing colours. Row 1: (1) footprints on a stone path leading to a mountain gate; (2) a bamboo-slip checklist with a calligraphy brush; (3) a stack of ancient scrolls tied with a golden seal. Row 2: (4) a rising sun over sea of clouds; (5) a radiant sun with a ring of ten small suns; (6) a small spirit flame inside a lotus oil lamp. Row 3: (7) a tall blazing flame pillar; (8) an open treasure chest with one glowing spirit stone; (9) a pile of glowing spirit stones with swirling qi. PURE SOLID BLACK background, no text, no numbers.`
- Lưới 2: `Perfect, same exact style, frame, layout (3x3 grid, square 1:1, black background, no text). Next nine: Row 1: (1) a silk money pouch spilling copper coins (salary); (2) a golden arrow striking the centre of a target with a glowing wish lantern; (3) a sturdy stone foundation pillar on a mountain base glowing softly. Row 2: (4) a glowing golden elixir core pill floating above a cauldron; (5) a tiny glowing spirit infant sitting on a lotus; (6) a celestial figure silhouette ascending in a column of divine light. Row 3: (7) an ornate treasure pavilion building with lanterns; (8) a paw print surrounded by small spirit beasts (fox, crane, tiger cub); (9) a majestic divine qilin head wearing a golden crown.`
- Lưới 3: `Great, same exact style, frame and 3x3 layout (square, black background, no text). Next nine: Row 1: (1) a full set of ornate cultivator armour (helmet and chest plate); (2) a cluster of five hanging medals; (3) a glowing crescent moon over a mountain. Row 2: (4) a hundred-day incense burner with rising smoke and a small calendar scroll; (5) an hourglass framed by the four seasons (plum blossom, lotus, maple leaf, snow); (6) a small neat stack of seven copper coins with a sprout. Row 3: (7) a pile of silver ingots; (8) a tall stack of gold ingots topped with a glowing jade gem; (9) a jade gourd pouring out a river of golden coins that turns into a cultivator flying upward on a cloud.`
- Viên Mãn Đạo Quả: `Last one, the ultimate special achievement: ONE single large round emblem centred in a square 1:1 image, same painterly style and same round frame shape, but its rim is more magnificent — ornate gold with a subtle seven-colour prismatic shimmer and tiny gems. Inside: a glowing golden Dao fruit (a radiant golden peach-like fruit) floating above a yin-yang lotus, with a faint crown-shaped halo of light behind it and star sparkles. PURE SOLID BLACK background, no text.`

## 15. Lô D-71 (29/12/2026) — biểu tượng giao diện

Ảnh vuông lưới 3×3, nền đen; Claude cắt từng ô, tách nền (rembg + độ sáng), 128px, `public/assets/ngoai-hinh/icon/`. Ảnh gốc: `anh-goc/2026-12-29/d71-icon/`.
- Lưới 1: `Generate an image: a set of UI ICONS for a mobile xianxia (Chinese cultivation) game, painterly anime game-art style but with BOLD, SIMPLE, CHUNKY silhouettes that stay readable at very small sizes (24 px), rich gold, jade-green and warm colours with soft highlights. Square 1:1 image with an EXACT 3x3 GRID of nine separate icons, each centred in its own equal cell with wide dark gaps, NO frames, NO circles behind them. Row 1: (1) an ornate golden trophy cup with jade handles and a small jade gem; (2) a cultivator character bust (topknot, robe collar) on a small round jade token; (3) a drawstring cloth treasure pouch (qiankun bag) with gold embroidery. Row 2: (4) a three-step jade-and-gold ranking podium with a laurel; (5) a glowing jade paw print; (6) a golden imperial command token with a small crown on top and red tassel. Row 3: (7) a jade name seal with a small bronze cogwheel behind it; (8) a half-open red lacquered door with gold studs and light coming out; (9) a neat stack of gold coins and one glowing spirit stone. PURE SOLID BLACK background, no text.`
- Lưới 2: `Great, exactly the same style and layout (3x3 grid, nine separate icons, no frames, no grid lines, pure solid black background, no text). Next nine: Row 1: (1) an open ancient cultivation manual book with glowing golden pages and a jade bookmark; (2) a jade elixir gourd with a glowing golden pill beside it; (3) two crossed ornate swords, one jade, one gold. Row 2: (4) a speckled spirit beast egg glowing softly in a nest of clouds; (5) a neatly folded immortal robe in white and jade with gold trim; (6) a small golden magic treasure bell with jade inlay and floating sparkles. Row 3: (7) a round carved jade portrait frame ring with gold ornaments; (8) a hanging landscape scroll painting of misty mountains; (9) a glowing golden spirit orb with swirling qi and tiny stars.`
