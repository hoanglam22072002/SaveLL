/**
 * D-43 — Châm ngôn ở màn bắt đầu: tiết kiệm + tu tiên. Câu Hán Việt cổ (công cộng) kèm nghĩa; câu cuối là slogan app.
 */
export interface ChamNgon {
  han: string;
  chu: string;
  nghia: string;
}

/** D-43b — lời dẫn hiện từng dòng ở màn intro, trước màn logo và đăng nhập. Dòng cuối là slogan (tô vàng). */
export const LOI_DAN: readonly string[] = [
  'Thế gian có ba nghìn đại đạo.',
  'Có người tu kiếm, có người luyện đan…',
  'Còn ngươi, tu bằng từng đồng để dành.',
  'Mỗi đồng giữ lại là một tia linh khí.',
  'Giữ càng lâu, tu vi càng thâm hậu.',
  'Tiêu hoang một bữa, đạo tâm lung lay.',
  'Không có tiền, tu cái gì tiên?',
];

export const CHAM_NGON: readonly ChamNgon[] = [
  {han: '積小成大', chu: 'Tích tiểu thành đại, tích thiểu thành đa.', nghia: 'Góp nhỏ thành lớn, góp ít thành nhiều.'},
  {han: '水滴石穿', chu: 'Thủy tích thạch xuyên.', nghia: 'Giọt nước nhỏ đều mỗi ngày cũng xuyên thủng được đá.'},
  {han: '積穀防饑', chu: 'Tích cốc phòng cơ.', nghia: 'Trữ thóc lúc no để phòng khi đói — để dành hôm nay, vững vàng ngày mai.'},
  {han: '儉以養德', chu: 'Tĩnh dĩ tu thân, kiệm dĩ dưỡng đức.', nghia: 'Tĩnh lặng để tu thân, tiết kiệm để nuôi đức.'},
  {han: '由儉入奢易', chu: 'Do kiệm nhập xa dị, do xa nhập kiệm nan.', nghia: 'Từ tiết kiệm sang xa hoa thì dễ, từ xa hoa quay về tiết kiệm mới khó.'},
  {han: '千里之行', chu: 'Thiên lý chi hành, thủy ư túc hạ.', nghia: 'Hành trình ngàn dặm bắt đầu từ một bước chân.'},
  {han: '道在日常', chu: 'Đạo tại nhật thường.', nghia: 'Đạo nằm ở việc nhỏ mỗi ngày, không ở nơi xa xôi.'},
  {han: '心靜如水', chu: 'Tâm tịnh như thủy, chí kiên như thạch.', nghia: 'Lòng lặng như nước, chí vững như đá — không tiêu theo cảm xúc.'},
  {han: '積小成仙', chu: 'Không có tiền tu cái gì tiên.', nghia: 'Tích tiểu thành tiên — mỗi đồng giữ lại là một phần tu vi.'},
];
