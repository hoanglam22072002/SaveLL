import {nguyenThanDef} from '../config/nguyenThan';
import {CP_NHAP_MON_ID, CP_TU_SOI_ID, planCp, type CpAction} from './congPhap';
import {DANH_HIEU_PREFIX, earnedExtraTitleIds, isExtraTitle} from './danhHieu';
import {missingAchievementPhapBao, newRow as newPhapBaoRow, nguyenThanIdFromPhapTuong, PHAP_BAO_PREFIX, planOpenBox} from './phapBao';
import {planAutoFreeze, planBuyFreeze, planDisable, planEnable, planTichTieu, TICH_TIEU_CFG_ID, TICH_TIEU_REASON, vnDay, type TichTieuCfg} from './tichTieu';
import {grantMeta, missingAchievementNguyenThan, NGUYEN_THAN_PREFIX, planBuyNguyenThan, planSpin} from './nguyenThan';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {DailyMissionKey} from '../types';
import type {AppSnapshot, BreakthroughResult, CpResult, Repository, RootPillKind, RootPillResult} from './repository';
import {planBreakthrough, planRootPill, planVienManRoll, vienManOf} from './tuLuyen';
import {AVATAR_ITEM_ID, dbSubRealm, normalizedType, realmIndexOfKey, VIEN_MAN_PREFIX} from './supabaseLogic';
import {starterPet} from '../config/baoCac';
import {cryptoRandom} from '../config/linhCan';
import {missingAchievementOutfits, rollTienY} from './tienY';
import {balance} from '../config/balance';
import {
  buildSnapshot,
  planBalanceUpdate,
  planBuy,
  planCollect,
  planEquip,
  planNewCharacter,
  planToggleMission,
  planWithdraw,
  meritTotal,
  currentBalanceOf,
  vnDate,
  normalizeSettings,
  type DbRows,
  type SettingsInput,
} from './supabaseLogic';
import {ACHIEVEMENT_TEXT} from '../config/thanhTuu';
import {ACHIEVEMENT_ITEM_PREFIX, achievementDef, achievementRewardNames, planClaim} from './thanhTuu';
import type {AchievementClaimResult, WithdrawResult} from './repository';
import {adminFlags, outcomeRand, pillRows, tuviTarget, type AdminAction} from './admin';
import {planDecompose, planDiscard, planPurchaseMany} from './shopLogic';
import {parseRootKey} from '../config/linhCan';
import {realmInfo} from '../engine/realm';
import {BXH_LIMIT, fromDbRows, type BxhDbRow, type BxhKind, type BxhResult} from './bangXepHang';

const shopName = (pillId: string) => balance.shop.catalog.find((i) => i.id === pillId)?.name ?? pillId;

const DAY_MS = 86_400_000;

/** Đổi lỗi supabase-js sang câu tiếng Việt (giao diện báo bằng toast). */
function fail(action: string, error: {message?: string} | null): never {
  const msg = error?.message ?? '';
  if (/Failed to fetch|NetworkError|fetch failed/i.test(msg)) {
    throw new Error(`${action} thất bại: mất kết nối mạng hoặc Supabase đang tạm dừng. Thử lại sau.`);
  }
  if (/Điểm cống hiến không đủ/.test(msg)) throw new Error(msg);
  throw new Error(`${action} thất bại${msg ? `: ${msg}` : ''}.`);
}

/**
 * US-42 — Kho dữ liệu thật trên Supabase (cùng interface với MockRepository).
 * Chỉ dùng publishable key + phiên đăng nhập; RLS bảo đảm mỗi người chỉ đọc/ghi dữ liệu của mình.
 * Thứ tự ghi: sự kiện trước, bộ nhớ đệm (characters) sau — lệch thì lần sau vẫn dựng lại được từ sự kiện.
 */
export class SupabaseRepository implements Repository {
  readonly kind = 'supabase' as const;

  constructor(private readonly db: SupabaseClient) {}

  private async userId(): Promise<string> {
    const {data} = await this.db.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new Error('Phiên đăng nhập đã hết, đạo hữu đăng nhập lại nhé.');
    return id;
  }

  /**
   * D-70c: Supabase chỉ trả tối đa 1.000 dòng mỗi lần đọc. Túi đồ, sổ CH… vượt 1.000 dòng thì phần mới nhất bị
   * bỏ sót (mở 99 hộp chỉ thấy vài món, CH tính thiếu). Đọc lần lượt từng trang 1.000 dòng cho tới hết.
   */
  private async allRows<T, E>(page: (from: number, to: number) => PromiseLike<{data: T[] | null; error: E | null}>): Promise<{data: T[]; error: E | null}> {
    const SIZE = 1000;
    const out: T[] = [];
    for (let from = 0; from < 200_000; from += SIZE) {
      const r = await page(from, from + SIZE - 1);
      if (r.error) return {data: out, error: r.error};
      const rows = r.data ?? [];
      out.push(...rows);
      if (rows.length < SIZE) break;
    }
    return {data: out, error: null};
  }

  /**
   * D-71b: xóa nhiều dòng túi đồ theo từng đợt 150 mã. Danh sách mã nằm trên địa chỉ yêu cầu; phân rã / bỏ 1.000 món
   * một lần làm địa chỉ quá dài và Supabase từ chối (lỗi khi phân rã từ 1.000 trang bị trở lên).
   */
  private async deleteInventory(ids: readonly string[]): Promise<{error: {message?: string} | null}> {
    for (let i = 0; i < ids.length; i += 150) {
      const d = await this.db.from('inventory').delete().in('item_id', ids.slice(i, i + 150));
      if (d.error) return {error: d.error};
    }
    return {error: null};
  }

  private async loadRows(now: number): Promise<DbRows> {
    await this.userId();
    const since = vnDate(now - 7 * DAY_MS);
    const [ch, fin, src, inc, bal, goal, done, mis, mer, med, inv] = await Promise.all([
      this.db.from('characters').select('*').maybeSingle(),
      this.db.from('finance_settings').select('target_percent, primary_source_id').maybeSingle(),
      this.db.from('income_sources').select('id, name, day_of_month, is_primary, active').order('created_at'),
      this.allRows((a, b) => this.db.from('income_events').select('id, source_id, period, at, amount, status').order('at').order('id').range(a, b)),
      this.allRows((a, b) => this.db.from('balance_records').select('id, at, amount, prev_amount, type, reason, penalty').order('at').order('id').range(a, b)),
      this.db.from('goals').select('id, name, amount, status').eq('status', 'active').maybeSingle(),
      this.db.from('goals').select('id', {count: 'exact', head: true}).eq('status', 'done'),
      this.db.from('daily_missions').select('date, mission_key, status').gte('date', since),
      this.allRows((a, b) => this.db.from('merit_ledger').select('id, at, delta, reason, ref_id').order('at').order('id').range(a, b)),
      this.allRows((a, b) => this.db.from('medals').select('medal_id, obtained_at, from_realm').order('obtained_at').order('medal_id').range(a, b)),
      this.allRows((a, b) => this.db.from('inventory').select('item_id, item_type, obtained_at, equipped, meta').order('obtained_at').order('item_id').range(a, b)),
    ]);
    for (const r of [ch, fin, src, inc, bal, goal, mis, mer, med, inv]) {
      if (r.error) fail('Tải dữ liệu', r.error);
    }
    return {
      character: ch.data,
      finance: fin.data,
      incomeSources: src.data ?? [],
      incomeEvents: inc.data ?? [],
      balanceRecords: bal.data ?? [],
      goal: goal.data,
      goalsDone: done.count ?? 0,
      missions: mis.data ?? [],
      merit: mer.data ?? [],
      medals: med.data ?? [],
      inventory: (inv.data ?? []).map((r) => ({...r, item_type: normalizedType(r)})),
    } as DbRows;
  }

  /**
   * Cất đồ vào túi. CSDL chưa chạy migration D-24 (loại 'pill') thì lưu viên đan dạng 'souvenir' kèm meta.pillId —
   * app vẫn hiểu là đan, không cần chạy thêm SQL.
   */
  private async insertInventory(items: {item_type: string; meta?: unknown}[] | {item_type: string; meta?: unknown}) {
    const list = Array.isArray(items) ? items : [items];
    let r = await this.db.from('inventory').insert(list);
    const fallback = ['pill', 'phap-tuong'];
    if (r.error?.code === '23514' && list.some((i) => fallback.includes(i.item_type))) {
      r = await this.db.from('inventory').insert(list.map((i) => (fallback.includes(i.item_type) ? {...i, item_type: 'souvenir'} : i)));
    }
    return r;
  }

  private starterTried = false;
  private ptConvertTried = false;
  private pbGrantFailed = false;
  private ntGrantFailed = false;
  private outfitGrantFailed = false;
  private freezeFailed = false;

  async getSnapshot(): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.loadRows(now);
    // D-24: nhân vật chưa có Linh Thú nào thì tặng 1 con khởi đầu (một lần), để Động phủ luôn có thú đồng hành.
    if (rows.character && !this.starterTried && !rows.inventory.some((i) => i.item_type === 'pet')) {
      this.starterTried = true;
      const pet = starterPet(cryptoRandom);
      const r = await this.db.from('inventory').insert(pet);
      if (!r.error) return buildSnapshot(await this.loadRows(now), now);
    }
    const snap = buildSnapshot(rows, now);
    // D-45: pháp tướng cũ → Nguyên Thần cùng tên (chỉ số random crypto, lưu trước khi hiện), rồi xóa dòng pháp tướng.
    const oldPt = rows.character && !this.ptConvertTried
      ? rows.inventory.filter((i) => i.item_type === 'phap-tuong' || Boolean((i.meta as {phapTuongId?: string} | null)?.phapTuongId))
      : [];
    if (oldPt.length) {
      this.ptConvertTried = true;
      const owned = new Set((snap.nguyenThan ?? []).map((n) => n.id));
      let equippedNt = (snap.nguyenThan ?? []).some((n) => n.equipped);
      for (const r of oldPt) {
        const def = nguyenThanDef(nguyenThanIdFromPhapTuong((r.meta as {phapTuongId?: string} | null)?.phapTuongId ?? r.item_id));
        if (!def) continue;
        if (!owned.has(def.id)) {
          const equip = r.equipped && !equippedNt;
          const ins = await this.db.from('inventory').insert({item_id: `${NGUYEN_THAN_PREFIX}${def.id}`, item_type: 'souvenir', equipped: equip, meta: grantMeta(def, cryptoRandom)});
          if (ins.error && ins.error.code !== '23505') continue;
          owned.add(def.id);
          equippedNt = equippedNt || equip;
        }
        await this.db.from('inventory').delete().eq('item_id', r.item_id);
      }
      return buildSnapshot(await this.loadRows(now), now);
    }
    // D-40: Nguyên Thần thưởng thành tựu còn thiếu → cấp (chỉ số random crypto, lưu trước khi hiện).
    const ntMiss = rows.character && !this.ntGrantFailed ? missingAchievementNguyenThan(snap) : [];
    if (ntMiss.length) {
      let added = 0;
      for (const d of ntMiss) {
        const r = await this.db.from('inventory').insert({item_id: `${NGUYEN_THAN_PREFIX}${d.id}`, item_type: 'souvenir', equipped: false, meta: grantMeta(d, cryptoRandom)});
        if (r.error && r.error.code !== '23505') this.ntGrantFailed = true;
        else added += 1;
      }
      if (added) return buildSnapshot(await this.loadRows(now), now);
    }
    // D-45: Pháp bảo thưởng thành tựu còn thiếu → cấp (chỉ số random crypto).
    const pbMiss = rows.character && !this.pbGrantFailed ? missingAchievementPhapBao(snap) : [];
    if (pbMiss.length) {
      let added = 0;
      for (const d of pbMiss) {
        const r = await this.db.from('inventory').insert(newPhapBaoRow(d, 'achievement', cryptoRandom));
        if (r.error) this.pbGrantFailed = true;
        else added += 1;
      }
      if (added) return buildSnapshot(await this.loadRows(now), now);
    }
    // D-57: ngoại trang thưởng thành tựu khó còn thiếu → cấp.
    const otMiss = rows.character && !this.outfitGrantFailed ? missingAchievementOutfits(snap) : [];
    if (otMiss.length) {
      let added = 0;
      for (const m of otMiss) {
        const r = await this.db.from('inventory').insert({item_id: m.itemId, item_type: 'outfit', equipped: false});
        if (r.error && r.error.code !== '23505') this.outfitGrantFailed = true;
        else added += 1;
      }
      if (added) return buildSnapshot(await this.loadRows(now), now);
    }
    // D-42: lỡ ngày Tích Tiểu → tự dùng Bùa Giữ Chuỗi (mỗi ngày lỡ 1 bùa); không đủ bùa thì đứt chuỗi.
    const frozen = rows.character && !this.freezeFailed ? planAutoFreeze(snap, vnDate(now)) : null;
    if (frozen) {
      try {
        await this.saveTichTieuCfg(rows, frozen);
        return buildSnapshot(await this.loadRows(now), now);
      } catch {
        this.freezeFailed = true;
      }
    }
    return snap;
  }

  /** D-42: lưu cấu hình Tích Tiểu vào dòng ẩn `tich-tieu-cfg` (không cần migration). */
  private async saveTichTieuCfg(rows: DbRows, cfg: TichTieuCfg) {
    const has = rows.inventory.some((i) => i.item_id === TICH_TIEU_CFG_ID);
    const r = has
      ? await this.db.from('inventory').update({meta: {tichTieu: cfg}}).eq('item_id', TICH_TIEU_CFG_ID)
      : await this.db.from('inventory').insert({item_id: TICH_TIEU_CFG_ID, item_type: 'souvenir', equipped: false, meta: {tichTieu: cfg}});
    if (r.error) fail('Lưu Tích Tiểu', r.error);
  }

  async setTichTieuEnabledMock(enabled: boolean): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const snap = buildSnapshot(rows, now);
    await this.saveTichTieuCfg(rows, enabled ? planEnable(snap, vnDate(now)) : planDisable(snap));
    return this.getSnapshot();
  }

  /** D-42: Tích Tiểu hôm nay = 1 lần gửi (reason 'tich-tieu') + CH nhiệm vụ; thưởng theo chuỗi ngày, không theo số tiền. */
  async tichTieuMock(amount: number): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planTichTieu(buildSnapshot(rows, now), amount, currentBalanceOf(rows), vnDate(now));
    if (!plan.ok) throw new Error(plan.error);
    await this.updateBalanceMock(plan.newBalance, TICH_TIEU_REASON);
    const l = await this.db.from('merit_ledger').insert({delta: plan.merit, reason: 'mission', ref_id: `${vnDate(now)}:tichTieu`});
    if (l.error) fail('Ghi điểm cống hiến', l.error);
    await this.saveTichTieuCfg(await this.loadRows(now), plan.cfg);
    return this.getSnapshot();
  }

  async buyBuaGiuChuoiMock(): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const a = adminFlags();
    const plan = planBuyFreeze(buildSnapshot(rows, now), meritTotal(rows), a.enabled && a.freeShop);
    if (!plan.ok) throw new Error(plan.error);
    if (plan.cost > 0) {
      const l = await this.db.from('merit_ledger').insert({delta: -plan.cost, reason: 'purchase', ref_id: 'bua-giu-chuoi'});
      if (l.error) fail('Trừ điểm cống hiến', l.error);
    }
    await this.saveTichTieuCfg(rows, plan.cfg);
    return this.getSnapshot();
  }

  /** D-40: quay Nguyên Thần — random crypto, LƯU trước khi giao diện chạy vòng quay (INV-04). */
  async spinNguyenThanMock(): Promise<{snapshot: AppSnapshot; id: string}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planSpin(buildSnapshot(rows, now), cryptoRandom);
    if (!plan.ok) throw new Error(plan.error);
    const r = await this.db
      .from('inventory')
      .insert({item_id: `${NGUYEN_THAN_PREFIX}${plan.def.id}`, item_type: 'souvenir', equipped: plan.equip, meta: plan.meta});
    if (r.error) fail('Lưu Nguyên Thần', r.error);
    return {snapshot: await this.getSnapshot(), id: plan.def.id};
  }

  async buyNguyenThanMock(id: string): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const a = adminFlags();
    const plan = planBuyNguyenThan(buildSnapshot(rows, now), id, meritTotal(rows), a.enabled && a.freeShop, cryptoRandom);
    if (!plan.ok) throw new Error(plan.error);
    const r = await this.db.from('inventory').insert({item_id: `${NGUYEN_THAN_PREFIX}${id}`, item_type: 'souvenir', equipped: false, meta: plan.meta});
    if (r.error) fail('Mua Nguyên Thần', r.error);
    if (plan.cost > 0) {
      const l = await this.db.from('merit_ledger').insert({delta: -plan.cost, reason: 'purchase', ref_id: `${NGUYEN_THAN_PREFIX}${id}`});
      if (l.error) {
        await this.db.from('inventory').delete().eq('item_id', `${NGUYEN_THAN_PREFIX}${id}`);
        fail('Trừ điểm cống hiến', l.error);
      }
    }
    return this.getSnapshot();
  }

  async equipNguyenThanMock(id: string | null): Promise<AppSnapshot> {
    await this.requireCharacter(Date.now());
    const off = await this.db.from('inventory').update({equipped: false}).like('item_id', `${NGUYEN_THAN_PREFIX}%`).eq('equipped', true);
    if (off.error) fail('Đổi Nguyên Thần', off.error);
    if (id) {
      const on = await this.db.from('inventory').update({equipped: true}).eq('item_id', `${NGUYEN_THAN_PREFIX}${id}`);
      if (on.error) fail('Đổi Nguyên Thần', on.error);
    }
    return this.getSnapshot();
  }

  /** D-45: mở Bảo Hạp Pháp Bảo — random crypto, LƯU trước khi giao diện chạy hiệu ứng (INV-04). */
  async openPhapBaoBoxMock(qty: number): Promise<{snapshot: AppSnapshot; ids: string[]; tienY?: string | null}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const a = adminFlags();
    const plan = planOpenBox(qty, meritTotal(rows), a.enabled && a.freeShop, cryptoRandom);
    if (!plan.ok) throw new Error(plan.error);
    const r = await this.db.from('inventory').insert(plan.rows);
    if (r.error) fail('Lưu Pháp bảo', r.error);
    if (plan.cost > 0) {
      const l = await this.db.from('merit_ledger').insert({delta: -plan.cost, reason: 'purchase', ref_id: `phap-bao-hop:${plan.rows.length}`});
      if (l.error) {
        await this.db.from('inventory').delete().in('item_id', plan.rows.map((x) => x.item_id));
        fail('Trừ điểm cống hiến', l.error);
      }
    }
    // D-57: cơ duyên tiên y — random crypto, lưu trước khi hiện.
    const ownedOutfits = new Set(rows.inventory.filter((i) => i.item_type === 'outfit').map((i) => i.item_id));
    let tienY = rollTienY(plan.rows.length, ownedOutfits, rows.character?.gender === 'nu' ? 'nu' : 'nam', cryptoRandom);
    if (tienY) {
      const t = await this.db.from('inventory').insert({item_id: tienY, item_type: 'outfit', equipped: false});
      if (t.error) tienY = null;
    }
    return {snapshot: await this.getSnapshot(), ids: plan.rows.map((x) => x.item_id), tienY};
  }

  async equipPhapBaoMock(itemId: string | null): Promise<AppSnapshot> {
    await this.requireCharacter(Date.now());
    const off = await this.db.from('inventory').update({equipped: false}).like('item_id', `${PHAP_BAO_PREFIX}%`).eq('equipped', true);
    if (off.error) fail('Đổi Pháp bảo', off.error);
    if (itemId) {
      if (!itemId.startsWith(PHAP_BAO_PREFIX)) throw new Error('Không có Pháp bảo này.');
      const on = await this.db.from('inventory').update({equipped: true}).eq('item_id', itemId);
      if (on.error) fail('Đổi Pháp bảo', on.error);
    }
    return this.getSnapshot();
  }

  /** D-47: thao tác Công pháp — random crypto, LƯU trước khi giao diện chạy hiệu ứng (INV-04); tu vi ghi cultivation_events 'daily' (INV-06). */
  async congPhapMock(a: CpAction): Promise<CpResult> {
    const now = Date.now();
    const iso = new Date(now).toISOString();
    const rows = await this.requireCharacter(now);
    const snap = buildSnapshot(rows, now);
    const today = vnDate(now);
    const ad = adminFlags();
    const res = planCp(
      {
        books: snap.congPhap ?? [],
        today,
        merit: meritTotal(rows),
        free: ad.enabled && ad.freeShop,
        qiClass: snap.character.qiClass,
        qiGrade: snap.character.qiGrade,
        tichTieuToday: (snap.tichTieu?.days ?? []).includes(today),
        tuSoi: snap.cpTuSoi ?? {},
        elements: snap.character.elements,
        daNhapMon: snap.cpNhapMon,
      },
      a,
      cryptoRandom,
    );
    if (!res.ok) throw new Error(res.error);
    const p = res.plan;
    const buy = p.merits.find((m) => m.reason === 'purchase');
    if (buy) {
      const l = await this.db.from('merit_ledger').insert({delta: buy.delta, reason: buy.reason, ref_id: buy.ref});
      if (l.error) fail('Trừ điểm cống hiến', l.error);
    }
    if (p.inserts.length) {
      const r = await this.db.from('inventory').insert(p.inserts);
      if (r.error) {
        if (buy) await this.db.from('merit_ledger').insert({delta: -buy.delta, reason: 'undo', ref_id: buy.ref});
        fail('Lưu công pháp', r.error);
      }
    }
    for (const u of p.updates) {
      const r = await this.db.from('inventory').update({meta: u.meta}).eq('item_id', u.itemId);
      if (r.error) fail('Lưu công pháp', r.error);
    }
    if (p.nhapMonMark && !snap.cpNhapMon) {
      const r = await this.db.from('inventory').insert({item_id: CP_NHAP_MON_ID, item_type: 'souvenir', equipped: false, meta: {nhapMon: today}});
      if (r.error && r.error.code !== '23505') fail('Ghi dấu nhập môn', r.error);
    }
    if (p.deletes.length) {
      const r = await this.deleteInventory(p.deletes);
      if (r.error) fail('Lãng quên công pháp', r.error);
    }
    if (p.tuSoi) {
      const has = rows.inventory.some((i) => i.item_id === CP_TU_SOI_ID);
      const r = has
        ? await this.db.from('inventory').update({meta: {tuSoi: p.tuSoi}}).eq('item_id', CP_TU_SOI_ID)
        : await this.db.from('inventory').insert({item_id: CP_TU_SOI_ID, item_type: 'souvenir', equipped: false, meta: {tuSoi: p.tuSoi}});
      if (r.error) fail('Lưu tự soi', r.error);
    }
    for (const m of p.merits.filter((x) => x.reason !== 'purchase')) {
      const l = await this.db.from('merit_ledger').insert({delta: m.delta, reason: m.reason, ref_id: m.ref});
      if (l.error) fail('Ghi điểm cống hiến', l.error);
    }
    if (p.tuvi !== 0) {
      const c = rows.character!;
      const before = Number(c.cultivation ?? 0);
      const after = Math.max(0, before + p.tuvi);
      if (after !== before) {
        const e = await this.db.from('cultivation_events').insert({kind: 'daily', delta: after - before, at: iso});
        if (e.error) fail('Ghi tu vi', e.error);
        const u = await this.db
          .from('characters')
          .update({cultivation: after, sub_realm: dbSubRealm(realmInfo(after, realmIndexOfKey(c.realm)).subIndex), updated_at: iso})
          .eq('user_id', c.user_id);
        if (u.error) fail('Cập nhật tu vi', u.error);
      }
    }
    return {snapshot: await this.getSnapshot(), ids: p.ids, note: p.note, ngoDaoOk: p.ngoDaoOk};
  }

  private async requireCharacter(now: number): Promise<DbRows> {
    const rows = await this.loadRows(now);
    if (!rows.character) throw new Error('Đạo hữu chưa Khai Linh tạo nhân vật.');
    return rows;
  }

  async toggleMissionMock(missionId: string): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const key = missionId.split(':').pop() as DailyMissionKey;
    const plan = planToggleMission(rows, key, now);
    const m = await this.db.from('daily_missions').upsert({...plan.mission}, {onConflict: 'user_id,date,mission_key'});
    if (m.error) fail('Lưu nhiệm vụ', m.error);
    for (const merit of plan.merits) {
      const l = await this.db.from('merit_ledger').insert(merit);
      if (l.error) fail('Ghi điểm cống hiến', l.error);
    }
    if (plan.event) {
      const e = await this.db.from('cultivation_events').insert(plan.event);
      if (e.error) fail('Ghi tu vi', e.error);
    }
    const u = await this.db.from('characters').update(plan.patch).eq('user_id', rows.character!.user_id);
    if (u.error) fail('Cập nhật nhân vật', u.error);
    return this.getSnapshot();
  }

  private async applyCollect(plan: ReturnType<typeof planCollect>, userId: string) {
    if (plan.event) {
      const e = await this.db.from('cultivation_events').insert(plan.event);
      if (e.error) fail('Ghi tu vi', e.error);
    }
    if (plan.patch) {
      const u = await this.db.from('characters').update(plan.patch).eq('user_id', userId);
      if (u.error) fail('Cập nhật nhân vật', u.error);
    }
  }

  async updateBalanceMock(newAmount: number, note?: string): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planBalanceUpdate(rows, newAmount, now, note);
    if (plan.collect.event) {
      const e = await this.db.from('cultivation_events').insert(plan.collect.event);
      if (e.error) fail('Ghi tu vi', e.error);
    }
    const b = await this.db.from('balance_records').insert(plan.record);
    if (b.error) fail('Lưu số dư', b.error);
    if (plan.penaltyEvent) {
      const p = await this.db.from('cultivation_events').insert(plan.penaltyEvent);
      if (p.error) fail('Ghi phạt tu vi', p.error);
    }
    const u = await this.db.from('characters').update(plan.patch).eq('user_id', rows.character!.user_id);
    if (u.error) fail('Cập nhật nhân vật', u.error);
    return this.getSnapshot();
  }

  async collectIdleQiMock(): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planCollect(rows, now);
    if (plan.clockRewound) throw new Error('Đồng hồ máy đang chạy lùi — chưa thu được linh khí.');
    await this.applyCollect(plan, rows.character!.user_id);
    return this.getSnapshot();
  }

  /** D-36: danh hiệu đang dùng = dòng ẩn `thanh-tuu-<id>` có equipped = true (chỉ một dòng). Không cần SQL mới. */
  async setTitleMock(id: string | null): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const markers = rows.inventory.filter((i) => i.item_id.startsWith(ACHIEVEMENT_ITEM_PREFIX));
    const extra = id !== null && isExtraTitle(id);
    // D-60: danh hiệu cảnh giới / chuỗi / công pháp — đạt hay chưa tính lại từ dữ liệu hiện có
    if (extra && !earnedExtraTitleIds(await this.getSnapshot(), vnDay(now)).includes(id as string)) throw new Error('Đạo hữu chưa khai phá danh hiệu này.');
    if (id && !extra && !markers.some((m) => m.item_id === `${ACHIEVEMENT_ITEM_PREFIX}${id}`)) throw new Error('Đạo hữu chưa khai phá danh hiệu này.');
    const extraRows = rows.inventory.filter((i) => i.item_id.startsWith(DANH_HIEU_PREFIX));
    const on = [...markers, ...extraRows].filter((m) => m.equipped).map((m) => m.item_id);
    if (on.length) {
      const a = await this.db.from('inventory').update({equipped: false}).in('item_id', on);
      if (a.error) fail('Bỏ danh hiệu', a.error);
    }
    if (id && extra) {
      const rid = `${DANH_HIEU_PREFIX}${id}`;
      const r = extraRows.some((m) => m.item_id === rid)
        ? await this.db.from('inventory').update({equipped: true}).eq('item_id', rid)
        : await this.db.from('inventory').insert({item_id: rid, item_type: 'souvenir', equipped: true, meta: {danhHieu: id}});
      if (r.error) fail('Chọn danh hiệu', r.error);
    } else if (id) {
      const b = await this.db.from('inventory').update({equipped: true}).eq('item_id', `${ACHIEVEMENT_ITEM_PREFIX}${id}`);
      if (b.error) fail('Chọn danh hiệu', b.error);
    }
    return this.getSnapshot();
  }

  async toggleEquipItemMock(itemId: string): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planEquip(rows, itemId);
    if (!plan) throw new Error('Đạo hữu chưa có món này.');
    if (plan.unequip.length) {
      const a = await this.db.from('inventory').update({equipped: false}).in('item_id', plan.unequip);
      if (a.error) fail('Gỡ trang bị', a.error);
    }
    const b = await this.db.from('inventory').update({equipped: plan.equipped}).eq('item_id', plan.itemId);
    if (b.error) fail('Trang bị', b.error);
    return this.getSnapshot();
  }

  async buyItemMock(itemId: string, qty = 1): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    // Hộp mù: kết quả random (crypto) được tính và LƯU trước khi giao diện hiện (INV-04).
    // D-26: admin mua miễn phí, bỏ qua khóa mở bán (không ghi sổ CH). D-27: mua nhiều cái một lần.
    const free = adminFlags().freeShop;
    const plan = free
      ? planPurchaseMany(itemId, rows.inventory, Number.MAX_SAFE_INTEGER, 'do-kiep', 999, qty)
      : planPurchaseMany(itemId, rows.inventory, meritTotal(rows), rows.character!.realm, 0, qty);
    if (!plan.ok) throw new Error(plan.error);
    if (!free) {
      const l = await this.db.from('merit_ledger').insert({delta: -plan.cost, reason: 'purchase', ref_id: plan.catalogId});
      if (l.error) fail('Trừ điểm cống hiến', l.error);
    }
    const i = await this.insertInventory(plan.items);
    if (i.error) fail('Cất vào túi đồ', i.error);
    return this.getSnapshot();
  }

  async decomposeGearMock(ids: string[]): Promise<{snapshot: AppSnapshot; merit: number; count: number}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planDecompose(rows.inventory, ids);
    if (!plan.ok) throw new Error(plan.error);
    const d = await this.deleteInventory(plan.ids);
    if (d.error) fail('Phân rã', d.error);
    const row = {delta: plan.merit, reason: 'decompose', ref_id: `phan-ra:${plan.ids.length}:${now}`};
    let l = await this.db.from('merit_ledger').insert(row);
    // CSDL chưa có lý do 'decompose' (migration D-27): ghi 'undo', vẫn nhận ra nhờ ref_id 'phan-ra:'.
    if (l.error?.code === '23514') l = await this.db.from('merit_ledger').insert({...row, reason: 'undo'});
    if (l.error) fail('Cộng điểm cống hiến', l.error);
    return {snapshot: await this.getSnapshot(), merit: plan.merit, count: plan.ids.length};
  }

  async discardItemsMock(ids: string[]): Promise<AppSnapshot> {
    const rows = await this.requireCharacter(Date.now());
    const plan = planDiscard(
      rows.inventory.map((r) => {
        const m = (r.meta ?? {}) as {locked?: boolean; phapBao?: {source?: string}};
        return {id: r.item_id, equipped: Boolean(r.equipped), locked: Boolean(m.locked), fixed: m.phapBao?.source === 'achievement'};
      }),
      ids,
    );
    if (!plan.ok) throw new Error(plan.error);
    const d = await this.deleteInventory(plan.ids);
    if (d.error) fail('Bỏ đồ', d.error);
    return this.getSnapshot();
  }

  async toggleGearLockMock(itemId: string): Promise<AppSnapshot> {
    const rows = await this.requireCharacter(Date.now());
    const row = rows.inventory.find((i) => i.item_id === itemId);
    if (!row) throw new Error('Không tìm thấy món này.');
    const u = await this.db.from('inventory').update({meta: {...(row.meta ?? {}), locked: !row.meta?.locked}}).eq('item_id', itemId);
    if (u.error) fail('Khóa trang bị', u.error);
    return this.getSnapshot();
  }

  async updateGoalSettingsMock(payload: SettingsInput): Promise<AppSnapshot> {
    const now = Date.now();
    const userId = await this.userId();
    const rows = await this.loadRows(now);

    if (!rows.character) {
      // Khai Linh lần đầu: nhân vật (kèm tư chất) được lưu trước khi giao diện hiện kết quả (INV-04).
      const plan = planNewCharacter(payload, now);
      let c = await this.db.from('characters').insert({user_id: userId, ...plan.character});
      if (c.error && /gender/.test(c.error.message ?? '')) {
        // Migration D-23 chưa chạy: lưu nhân vật không kèm giới tính, vẫn giữ tư chất đã random.
        const {gender: _g, ...rest} = plan.character;
        void _g;
        c = await this.db.from('characters').insert({user_id: userId, ...rest});
      }
      if (c.error) fail('Khai Linh', c.error);
      const s = await this.db.from('income_sources').insert(plan.incomeSource).select('id').single();
      if (s.error) fail('Lưu nguồn thu', s.error);
      const f = await this.db
        .from('finance_settings')
        .upsert({user_id: userId, target_percent: plan.settings.savePercent, primary_source_id: s.data.id});
      if (f.error) fail('Lưu cài đặt tài chính', f.error);
      const g = await this.db.from('goals').insert(plan.goal);
      if (g.error) fail('Lưu mục tiêu', g.error);
      if (plan.balanceRecord) {
        const b = await this.db.from('balance_records').insert(plan.balanceRecord);
        if (b.error) fail('Lưu số dư ban đầu', b.error);
      }
      return this.getSnapshot();
    }

    // Đã có nhân vật: chỉ cập nhật cài đặt, KHÔNG random lại tư chất.
    const s = normalizeSettings(payload);
    const c = await this.db.from('characters').update({dao_name: s.daoName}).eq('user_id', userId);
    if (c.error) fail('Đổi đạo hiệu', c.error);
    const f = await this.db.from('finance_settings').update({target_percent: s.savePercent}).eq('user_id', userId);
    if (f.error) fail('Lưu % mục tiêu', f.error);
    const primary = rows.incomeSources.find((x) => x.is_primary);
    if (primary) {
      const p = await this.db.from('income_sources').update({day_of_month: s.payDay}).eq('id', primary.id);
      if (p.error) fail('Lưu ngày lương', p.error);
    }
    if (rows.goal) {
      const g = await this.db.from('goals').update({name: s.goalName, amount: s.goalTarget}).eq('id', rows.goal.id);
      if (g.error) fail('Lưu mục tiêu', g.error);
    } else {
      const g = await this.db.from('goals').insert({name: s.goalName, amount: s.goalTarget, status: 'active'});
      if (g.error) fail('Lưu mục tiêu', g.error);
    }
    const last = rows.balanceRecords[rows.balanceRecords.length - 1];
    if (!last || Number(last.amount) !== s.initialBalance) {
      return this.updateBalanceMock(s.initialBalance, 'Cập nhật trong Thiết lập');
    }
    return this.getSnapshot();
  }

  async updateProfileMock(p: {daoName: string; gender: 'nam' | 'nu'; avatarUrl: string | null}): Promise<AppSnapshot> {
    const userId = await this.userId();
    const name = p.daoName.trim().slice(0, 20);
    if (name.length < 2) throw new Error('Đạo hiệu cần 2–20 ký tự.');
    const avatar = p.avatarUrl && p.avatarUrl.length > 150_000 ? null : p.avatarUrl;
    const u = await this.db.from('characters').update({dao_name: name, gender: p.gender}).eq('user_id', userId);
    if (u.error) fail('Lưu hồ sơ', u.error);
    // Ảnh đại diện: lưu ở characters.avatar_url nếu đã có cột; chưa có thì lưu trong túi đồ
    // (dòng ẩn AVATAR_ITEM_ID, meta.avatarUrl) — không cần chạy thêm SQL mà vẫn giữ được qua mọi máy.
    const col = await this.db.from('characters').update({avatar_url: avatar}).eq('user_id', userId);
    if (col.error) {
      if (!/avatar_url/.test(col.error.message ?? '')) fail('Lưu ảnh đại diện', col.error);
      const del = await this.db.from('inventory').delete().eq('item_id', AVATAR_ITEM_ID);
      if (del.error) fail('Lưu ảnh đại diện', del.error);
      if (avatar) {
        const ins = await this.db
          .from('inventory')
          .insert({item_id: AVATAR_ITEM_ID, item_type: 'souvenir', equipped: false, meta: {avatarUrl: avatar}});
        if (ins.error) fail('Lưu ảnh đại diện', ins.error);
      }
    }
    return this.getSnapshot();
  }

  async receiveIncomeMock(amount: number): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const src = rows.incomeSources.find((x) => x.is_primary) ?? rows.incomeSources[0];
    if (!src) throw new Error('Chưa có nguồn thu — vào Hồ sơ → Tài khoản để thiết lập.');
    const period = vnDate(now).slice(0, 7);
    const r = await this.db.from('income_events').upsert(
      {source_id: src.id, period, amount: Math.max(0, Math.round(amount)), status: 'received', at: new Date(now).toISOString()},
      {onConflict: 'source_id,period'},
    );
    if (r.error) fail('Ghi nhận lương', r.error);
    return this.getSnapshot();
  }

  async breakthroughMock(useHoMach: boolean): Promise<{snapshot: AppSnapshot; result: BreakthroughResult}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const snap = buildSnapshot(rows, now);
    const a = adminFlags();
    const plan = planBreakthrough(snap, useHoMach, outcomeRand(a.breakOutcome), {skipConditions: a.skipConditions});
    if (!plan.ok) throw new Error(plan.error);
    // Lưu kết quả trước khi giao diện hiện hiệu ứng (INV-04): bỏ đan, rồi ghi cảnh giới/tu vi/huân chương.
    const d = await this.db.from('inventory').delete().in('item_id', plan.consume);
    if (d.error) fail('Dùng đan', d.error);
    const iso = new Date(now).toISOString();
    const uid = rows.character!.user_id;
    if (plan.success) {
      const e = await this.db.from('cultivation_events').insert({kind: 'breakthrough', delta: 0, at: iso});
      if (e.error) fail('Ghi đột phá', e.error);
      const u = await this.db.from('characters').update({realm: plan.newRealmKey, sub_realm: dbSubRealm(plan.subIndex), updated_at: iso}).eq('user_id', uid);
      if (u.error) fail('Cập nhật cảnh giới', u.error);
      if (plan.medal) {
        const m = await this.db.from('medals').insert({medal_id: plan.medal.medalId, rarity: plan.medal.rarity, from_realm: plan.newRealmKey});
        if (m.error) fail('Nhận huân chương', m.error);
      }
      if (plan.vienManDone) {
        const v = await this.db
          .from('inventory')
          .update({meta: {vienMan: {hit: true, chosen: true, done: true}}})
          .eq('item_id', `${VIEN_MAN_PREFIX}${plan.fromRealm}`);
        if (v.error) fail('Ghi Viên Mãn', v.error);
      }
    } else if (plan.tuviLoss > 0) {
      const e = await this.db.from('cultivation_events').insert({kind: 'penalty', delta: -plan.tuviLoss, at: iso});
      if (e.error) fail('Ghi phản phệ', e.error);
      const u = await this.db
        .from('characters')
        .update({
          cultivation: Number(rows.character!.cultivation) - plan.tuviLoss,
          sub_realm: dbSubRealm(plan.subIndex),
          // D-30: Đạo cơ tổn hại có thể rớt 1 đại cảnh giới.
          ...(plan.dropped ? {realm: plan.newRealmKey} : {}),
          updated_at: iso,
        })
        .eq('user_id', uid);
      if (u.error) fail('Cập nhật tu vi', u.error);
    }
    const snapshot = await this.getSnapshot();
    const medal = plan.medal ? snapshot.medals.find((m) => m.id === plan.medal!.medalId)?.name ?? null : null;
    return {
      snapshot,
      result: {
        success: plan.success,
        rate: plan.rate,
        realmName: balance.realms[plan.newRealmIdx].name,
        tuviLoss: plan.tuviLoss,
        medalName: medal,
        failName: plan.failName,
        dropped: plan.dropped,
        vienMan: plan.success && plan.vienManDone,
      },
    };
  }

  /** D-39: cảm ngộ Viên Mãn — random crypto, LƯU dòng ẩn trước khi giao diện hiện kết quả (INV-04). */
  async rollVienManMock(): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planVienManRoll(buildSnapshot(rows, now), outcomeRand(adminFlags().breakOutcome));
    if (!plan.ok) return buildSnapshot(rows, now);
    const r = await this.db.from('inventory').insert({
      item_id: `${VIEN_MAN_PREFIX}${plan.record.realmKey}`,
      item_type: 'souvenir',
      equipped: false,
      meta: {vienMan: {hit: plan.record.hit, chosen: null, done: false}},
    });
    if (r.error && r.error.code !== '23505') fail('Cảm ngộ Viên Mãn', r.error);
    return this.getSnapshot();
  }

  async chooseVienManMock(chosen: boolean): Promise<AppSnapshot> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const rec = vienManOf(buildSnapshot(rows, now));
    if (!rec?.hit) throw new Error('Cảnh giới này không có cơ duyên Viên Mãn.');
    const r = await this.db
      .from('inventory')
      .update({meta: {vienMan: {hit: true, chosen, done: rec.done}}})
      .eq('item_id', `${VIEN_MAN_PREFIX}${rec.realmKey}`);
    if (r.error) fail('Chọn Viên Mãn', r.error);
    return this.getSnapshot();
  }

  async useRootPillMock(kind: RootPillKind): Promise<{snapshot: AppSnapshot; result: RootPillResult}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const a = adminFlags();
    const plan = planRootPill(buildSnapshot(rows, now), kind, outcomeRand(a.rootOutcome), {skipConditions: a.skipConditions});
    if (!plan.ok) throw new Error(plan.error);
    // Đổi tư chất làm đổi tốc độ tu luyện: thu tu vi treo theo tốc độ cũ trước.
    await this.applyCollect(planCollect(rows, now), rows.character!.user_id);
    const d = await this.db.from('inventory').delete().eq('item_id', plan.consume);
    if (d.error) fail('Dùng đan', d.error);
    if (plan.success && plan.newKey !== plan.oldKey) {
      const u = await this.db.from('characters').update({root_tier: plan.newKey}).eq('user_id', rows.character!.user_id);
      if (u.error) fail('Đổi tư chất', u.error);
    }
    return {snapshot: await this.getSnapshot(), result: {success: plan.success, rate: plan.rate, oldKey: plan.oldKey, newKey: plan.newKey}};
  }

  async exportJsonMock(): Promise<string> {
    const tables = [
      'characters', 'finance_settings', 'income_sources', 'income_events', 'balance_records', 'goals',
      'cultivation_events', 'daily_quests', 'expenses', 'medals', 'reconciles', 'surges',
      'daily_missions', 'merit_ledger', 'inventory',
    ];
    const out: Record<string, unknown> = {schemaVersion: 1, exportedAt: new Date().toISOString()};
    // D-70c: đọc đủ mọi dòng (quá 1.000 dòng thì đọc nhiều trang), sắp theo khóa để không trùng / sót giữa các trang.
    const KEY: Record<string, string[]> = {
      characters: ['user_id'], finance_settings: ['user_id'], inventory: ['item_id'], medals: ['medal_id'], daily_missions: ['date', 'mission_key'], daily_quests: ['date'], reconciles: ['month'],
    };
    for (const t of tables) {
      const keys = KEY[t] ?? ['id'];
      const r = await this.allRows((a, b) => keys.reduce((q, k) => q.order(k), this.db.from(t).select('*')).range(a, b));
      if (r.error) fail(`Xuất bảng ${t}`, r.error);
      out[t] = r.data;
    }
    return JSON.stringify(out, null, 2);
  }

  async importJsonMock(): Promise<AppSnapshot> {
    throw new Error('Nhập dữ liệu JSON vào tài khoản thật sẽ làm ở US-21.');
  }

  async resetDemoData(): Promise<AppSnapshot> {
    throw new Error('Xóa dữ liệu tài khoản thật sẽ làm ở US-22 — dữ liệu của đạo hữu vẫn an toàn.');
  }
  /**
   * D-25: nhận thưởng thành tựu. Ghi dòng đánh dấu trước (khóa chính chặn nhận 2 lần), rồi huân chương, đan, CH.
   * CH ghi reason 'achievement'; nếu CSDL chưa chạy migration 20261214180000 thì ghi reason 'streak' (vẫn nhận ra nhờ ref_id).
   */
  async claimAchievementMock(id: string): Promise<{snapshot: AppSnapshot; result: AchievementClaimResult}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const snap = buildSnapshot(rows, now);
    const plan = planClaim(snap, id, cryptoRandom);
    if (!plan.ok) throw new Error(plan.error);
    const mk = await this.db.from('inventory').insert(plan.marker);
    if (mk.error) {
      if (mk.error.code === '23505') throw new Error('Thành tựu này đã nhận thưởng rồi.');
      fail('Nhận thưởng thành tựu', mk.error);
    }
    let wrote = false;
    try {
      if (plan.medal) {
        const m = await this.db.from('medals').insert({...plan.medal, from_realm: 'thanh-tuu'});
        if (m.error && m.error.code !== '23505') fail('Ghi huân chương', m.error);
        wrote = true;
      }
      for (const pill of plan.pills) {
        const p = await this.insertInventory(pill);
        if (p.error) fail('Ghi đan dược', p.error);
        wrote = true;
      }
      if (plan.merit > 0) {
        const row = {delta: plan.merit, reason: 'achievement', ref_id: plan.meritRef};
        let l = await this.db.from('merit_ledger').insert(row);
        if (l.error?.code === '23514') l = await this.db.from('merit_ledger').insert({...row, reason: 'streak'});
        if (l.error) fail('Ghi điểm cống hiến', l.error);
      }
    } catch (e) {
      // Chưa ghi phần thưởng nào thì gỡ dấu "đã nhận" để đạo hữu bấm nhận lại được.
      if (!wrote) await this.db.from('inventory').delete().eq('item_id', plan.marker.item_id);
      throw e;
    }
    const def = achievementDef(id)!;
    const names = achievementRewardNames(id);
    return {
      snapshot: await this.getSnapshot(),
      result: {
        title: ACHIEVEMENT_TEXT[id]?.title ?? id,
        merit: plan.merit,
        pills: plan.pills.map((p) => shopName(p.meta.pillId)),
        medalName: plan.medal ? def.medal?.name ?? null : null,
        nguyenThanName: names.nguyenThan.join(', ') || null,
        phapBaoName: names.phapBao.join(', ') || null,
        ngoaiTrangName: names.ngoaiTrang.join(', ') || null,
      },
    };
  }
  /** D-31: gọi hàm SQL bang_xep_hang (security definer, chỉ trả cột không nhạy cảm). */
  async getLeaderboard(kind: BxhKind): Promise<BxhResult> {
    await this.userId();
    const {data, error} = await this.db.rpc('bang_xep_hang', {p_kind: kind, p_limit: BXH_LIMIT});
    if (error) {
      if (/bang_xep_hang|schema cache|does not exist|PGRST202/i.test(`${error.message} ${(error as {code?: string}).code ?? ''}`)) {
        throw new Error('Bảng xếp hạng chưa mở: cần chạy migration D-31 (bang_xep_hang) trên Supabase.');
      }
      fail('Tải bảng xếp hạng', error);
    }
    // Cột show_on_leaderboard chưa có (chưa chạy migration) thì coi như đang hiện.
    const me = await this.db.from('characters').select('show_on_leaderboard').maybeSingle();
    const hidden = !me.error && (me.data as {show_on_leaderboard?: boolean} | null)?.show_on_leaderboard === false;
    return fromDbRows(kind, (data ?? []) as BxhDbRow[], hidden);
  }

  async setLeaderboardVisibleMock(show: boolean): Promise<AppSnapshot> {
    const uid = await this.userId();
    const r = await this.db.from('characters').update({show_on_leaderboard: show}).eq('user_id', uid);
    if (r.error) fail('Đổi cài đặt bảng xếp hạng', r.error);
    return this.getSnapshot();
  }

  async isAdmin(): Promise<boolean> {
    const {data} = await this.db.auth.getSession();
    const uid = data.session?.user.id;
    if (!uid) return false;
    // Bảng app_admins chưa tạo (chưa chạy migration D-26) thì coi như không phải admin.
    const r = await this.db.from('app_admins').select('user_id').eq('user_id', uid).maybeSingle();
    return !r.error && Boolean(r.data);
  }

  /** Ghi tu vi admin (kind 'admin'; CSDL chưa có thì ghi 'quest') rồi cập nhật bộ nhớ đệm. */
  private async adminTuvi(uid: string, from: number, to: number, realmIdx: number, iso: string) {
    if (to !== from) {
      const ev = {kind: 'admin', delta: to - from, at: iso};
      let e = await this.db.from('cultivation_events').insert(ev);
      if (e.error?.code === '23514') e = await this.db.from('cultivation_events').insert({...ev, kind: 'quest'});
      if (e.error) fail('Ghi tu vi', e.error);
    }
    const u = await this.db
      .from('characters')
      .update({cultivation: to, sub_realm: dbSubRealm(realmInfo(to, realmIdx).subIndex), updated_at: iso})
      .eq('user_id', uid);
    if (u.error) fail('Cập nhật tu vi', u.error);
  }

  async adminActionMock(a: AdminAction): Promise<AppSnapshot> {
    if (!(await this.isAdmin())) throw new Error('Tài khoản này không có quyền admin.');
    const now = Date.now();
    const iso = new Date(now).toISOString();
    const rows = await this.requireCharacter(now);
    const c = rows.character!;
    const uid = c.user_id;
    const idx = realmIndexOfKey(c.realm);
    const tuvi = Number(c.cultivation);
    switch (a.kind) {
      case 'grant-merit': {
        const row = {delta: a.amount, reason: 'admin', ref_id: 'admin:merit'};
        let l = await this.db.from('merit_ledger').insert(row);
        if (l.error?.code === '23514') l = await this.db.from('merit_ledger').insert({...row, reason: 'streak'});
        if (l.error) fail('Cấp CH', l.error);
        break;
      }
      case 'grant-pills': {
        const r = await this.insertInventory(pillRows(a.count));
        if (r.error) fail('Cấp đan', r.error);
        break;
      }
      case 'tuvi-next':
        await this.applyCollect(planCollect(rows, now), uid);
        await this.adminTuvi(uid, tuvi, Math.max(tuvi, tuviTarget(idx)), idx, iso);
        break;
      case 'set-realm': {
        const ni = realmIndexOfKey(a.realmKey);
        const need = balance.realms[ni].threshold;
        const u = await this.db.from('characters').update({realm: balance.realms[ni].key}).eq('user_id', uid);
        if (u.error) fail('Đổi cảnh giới', u.error);
        await this.adminTuvi(uid, tuvi, Math.max(tuvi, need), ni, iso);
        break;
      }
      case 'set-root': {
        if (!parseRootKey(a.rootKey)) throw new Error('Tư chất không hợp lệ.');
        await this.applyCollect(planCollect(rows, now), uid);
        const u = await this.db.from('characters').update({root_tier: a.rootKey, updated_at: iso}).eq('user_id', uid);
        if (u.error) fail('Đổi tư chất', u.error);
        break;
      }
      case 'add-days': {
        const created = new Date(Date.parse(c.created_at) - a.days * DAY_MS).toISOString();
        const u = await this.db.from('characters').update({created_at: created}).eq('user_id', uid);
        if (u.error) fail('Đổi tuổi đạo', u.error);
        break;
      }
      case 'set-streak': {
        const u = await this.db.from('characters').update({streak_days: Math.max(0, Math.floor(a.days))}).eq('user_id', uid);
        if (u.error) fail('Đổi chuỗi điểm danh', u.error);
        break;
      }
      case 'reset-achievements': {
        const d = await this.db.from('inventory').delete().like('item_id', 'thanh-tuu-%');
        if (d.error) fail('Đặt lại thành tựu', d.error);
        break;
      }
      case 'reset-nguyen-than': {
        const d = await this.db.from('inventory').delete().like('item_id', `${NGUYEN_THAN_PREFIX}%`);
        if (d.error) fail('Đặt lại Nguyên Thần', d.error);
        this.ntGrantFailed = true; // không cấp bù lại ngay trong phiên này
        break;
      }
    }
    return this.getSnapshot();
  }
  async withdrawMock(amount: number, reasonId: string, useWaiver: boolean): Promise<{snapshot: AppSnapshot; result: WithdrawResult}> {
    const now = Date.now();
    const rows = await this.requireCharacter(now);
    const plan = planWithdraw(rows, amount, reasonId, useWaiver, now);
    if (!plan.ok) throw new Error(plan.error);
    if (plan.collect.event) {
      const e = await this.db.from('cultivation_events').insert(plan.collect.event);
      if (e.error) fail('Ghi tu vi', e.error);
    }
    const b = await this.db.from('balance_records').insert(plan.record);
    if (b.error) fail('Lưu lần rút', b.error);
    if (plan.penaltyEvent) {
      const p = await this.db.from('cultivation_events').insert(plan.penaltyEvent);
      if (p.error) fail('Ghi phạt tu vi', p.error);
    }
    const u = await this.db.from('characters').update(plan.patch).eq('user_id', rows.character!.user_id);
    if (u.error) fail('Cập nhật nhân vật', u.error);
    return {snapshot: await this.getSnapshot(), result: plan.result};
  }
}
