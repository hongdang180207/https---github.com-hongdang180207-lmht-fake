// Registry dữ liệu tướng, tăng trưởng, kỹ năng (nạp qua assets/champions/*.js) và 7 phép bổ trợ.

const CHAMP_LIST = [
  'masteryi', 'jax', 'jarvaniv', 'ezreal', 'leesin', 'yasuo',
  'olaf', 'zed', 'trundle', 'xinzhao', 'katarina',
  'vayne', 'yone', 'riven', 'rammus', 'leblanc',
  'locke', 'shyvana', 'blitzcrank', 'lucian', 'naafiri', 'jayce'
];

const CHAMP_LABEL = {};
const CHAMP_INFO = {};
const CHAMP_GROWTH = {};
const SKILL_META = {};

const SPELL_LIST = ['flash', 'ignite', 'smite', 'heal', 'barrier', 'ghost', 'exhaust'];

const SPELL_META = {
  flash:   { name: 'Tốc Biến', cd: 30, meta: 'Hồi: 30s | Dịch chuyển tức thời (185 px)', desc: 'Dịch chuyển tức thời qua tường Đại Địa Chấn và kỹ năng định hướng về phía con trỏ chuột.' },
  ignite:  { name: 'Thiêu Đốt', cd: 40, meta: 'Hồi: 40s | ST Chuẩn + Giảm 45% Hồi máu', desc: 'Thiêu đốt tướng địch trong tầm 420 px gây 160 + 18/cấp sát thương chuẩn trong 5s và giảm 45% hiệu lực hồi máu.' },
  smite:   { name: 'Trừng Trị', cd: 18, meta: 'Hồi: 18s | 450 + 45/cấp ST Chuẩn lên Quái & Lính', desc: 'Giáng sét trừng phạt quái rừng hoặc lính trong tầm 440 px gây 450 + 45/cấp sát thương chuẩn và hồi 85 + 8% Máu tối đa khi dùng lên quái rừng. Nếu không có quái/lính trong tầm, gây 65 + 10/cấp ST Chuẩn và làm chậm 1.75s lên tướng địch.' },
  heal:    { name: 'Hồi Máu', cd: 40, meta: 'Hồi: 40s | +Máu & +30% Tốc chạy (1.5s)', desc: 'Hồi ngay 145 + 15/cấp Máu và tăng +30% Tốc Độ Di Chuyển trong 1.5s giúp thả diều hoặc thoát hiểm.' },
  barrier: { name: 'Lá Chắn', cd: 35, meta: 'Hồi: 35s | Chặn sát thương trong 2.5s', desc: 'Tạo ngay một lớp Lá Chắn hấp thụ 170 + 18/cấp sát thương trong 2.5s.' },
  ghost:   { name: 'Tốc Hành', cd: 35, meta: 'Hồi: 35s | +35% Tốc chạy trong 6.0s', desc: 'Tăng +35% Tốc Độ Di Chuyển trong 6.0s giúp bám đuổi, né chiêu hoặc đẩy đường cực nhanh.' },
  exhaust: { name: 'Kiệt Sức', cd: 40, meta: 'Hồi: 40s | -40% Tốc chạy & -35% ST (3.0s)', desc: 'Làm suy yếu tướng địch trong tầm 420 px: giảm 40% Tốc Độ Di Chuyển và giảm 35% sát thương chúng gây ra (trừ ST chuẩn) trong 3.0s.' }
};

const MAX_LEVEL = 18;

window.GameChampions = window.GameChampions || {};

window.registerChampion = function (def) {
  if (!def || !def.id) return;
  if (!CHAMP_LIST.includes(def.id)) CHAMP_LIST.push(def.id);
  if (def.label !== undefined) CHAMP_LABEL[def.id] = def.label;
  if (def.info !== undefined) CHAMP_INFO[def.id] = def.info;
  if (def.growth !== undefined) CHAMP_GROWTH[def.id] = def.growth;
  if (def.skills !== undefined) SKILL_META[def.id] = def.skills;
  window.GameChampions[def.id] = def;
};
