import {missingAchievementPhapBao, newRow as newPhapBaoRow, phapBaoFromRow, planOpenBox, type PhapBaoOwned} from './phapBao';
import {equippedFields, planDecompose, planDiscard, planEquipToggle, planPurchaseMany, toOwned} from './shopLogic';
import {planBreakthrough, planRootPill, planVienManRoll, vienManOf} from './tuLuyen';
import {balance} from '../config/balance';
import {parseRootKey, rootKeyName} from '../config/linhCan';
import {realmInfo} from '../engine/realm';
import type {BreakthroughResult, RootPillKind, RootPillResult} from './repository';
import {createInitialMockSnapshot} from './mockData';
import type {AppSnapshot, CpResult, Repository} from './repository';
import {ACHIEVEMENT_TEXT} from '../config/thanhTuu';
import {achievementDef, achievementRewardNames, planClaim} from './thanhTuu';
import type {AchievementClaimResult, WithdrawResult} from './repository';
import {penalty} from '../engine/penalty';
import {adminFlags, outcomeRand, pillRows, tuviTarget, type AdminAction} from './admin';
import {demoPlayers, rankPlayers, type BxhKind, type BxhResult} from './bangXepHang';
import {vnDate} from './supabaseLogic';
import {nguyenThanDef} from '../config/nguyenThan';
import {cpFromRow, planCp, type CpAction} from './congPhap';
import {cryptoRandom} from '../config/linhCan';
import {missingAchievementOutfits, rollTienY} from './tienY';
import {planAutoFreeze, planBuyFreeze, planDisable, planEnable, planTichTieu, stateOf, TICH_TIEU_NOTE, vnDay} from './tichTieu';
import {grantMeta, missingAchievementNguyenThan, planBuyNguyenThan, planSpin, type NguyenThanOwned} from './nguyenThan';

const shopName = (pillId: string) => balance.shop.catalog.find((i) => i.id === pillId)?.name ?? pillId;

function cloneSnapshot(data: AppSnapshot): AppSnapshot {
  return JSON.parse(JSON.stringify(data)) as AppSnapshot;
}

export class MockRepository implements Repository {
  readonly kind = 'mock' as const;

  private state: AppSnapshot;

  constructor() {
    this.state = createInitialMockSnapshot();
  }

  async getSnapshot(): Promise<AppSnapshot> {
    // D-42: lỡ ngày Tích Tiểu thì tự dùng Bùa Giữ Chuỗi.
    const frozen = planAutoFreeze(this.state, vnDay(Date.now()));
    if (frozen) this.state = {...this.state, tichTieu: {...stateOf(this.state), cfg: frozen}};
    return cloneSnapshot(this.state);
  }

  async setTichTieuEnabledMock(enabled: boolean): Promise<AppSnapshot> {
    const today = vnDay(Date.now());
    const cfg = enabled ? planEnable(this.state, today) : planDisable(this.state);
    this.state = {...this.state, tichTieu: {...stateOf(this.state), cfg}};
    return cloneSnapshot(this.state);
  }

  async tichTieuMock(amount: number): Promise<AppSnapshot> {
    const today = vnDay(Date.now());
    const plan = planTichTieu(this.state, amount, this.state.currentBalance, today);
    if (!plan.ok) throw new Error(plan.error);
    await this.updateBalanceMock(plan.newBalance, TICH_TIEU_NOTE);
    const st = stateOf(this.state);
    const iso = new Date().toISOString();
    this.state = {
      ...this.state,
      tichTieu: {cfg: plan.cfg, days: [...new Set([...st.days, today])].sort()},
      character: {...this.state.character, meritPoints: this.state.character.meritPoints + plan.merit},
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: plan.merit, reason: 'Nhiệm vụ Tích Tiểu (demo)', createdAt: iso}],
    };
    return cloneSnapshot(this.state);
  }

  async buyBuaGiuChuoiMock(): Promise<AppSnapshot> {
    const c = this.state.character;
    const plan = planBuyFreeze(this.state, c.meritPoints, adminFlags().freeShop);
    if (!plan.ok) throw new Error(plan.error);
    this.state = {
      ...this.state,
      character: {...c, meritPoints: c.meritPoints - plan.cost},
      tichTieu: {...stateOf(this.state), cfg: plan.cfg},
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: -plan.cost, reason: 'Mua Bùa Giữ Chuỗi (demo)', createdAt: new Date().toISOString()}],
    };
    return cloneSnapshot(this.state);
  }

  async toggleMissionMock(missionId: string): Promise<AppSnapshot> {
    const target = this.state.missions.find((m) => m.id === missionId);
    if (!target) return cloneSnapshot(this.state);
    const missions = this.state.missions.map((m) => (m.id === missionId ? {...m, completed: !m.completed} : m));
    const allBefore = this.state.missions.every((m) => m.completed);
    const allAfter = missions.every((m) => m.completed);
    const sign = target.completed ? -1 : 1;
    // Giống bản thật (D-24): CH nhiệm vụ + thưởng Viên mãn ngày khi đủ 5, bỏ đánh dấu thì trừ lại.
    const delta = sign * target.meritReward + (allAfter && !allBefore ? balance.mission.rewards.fullDay : 0) - (allBefore && !allAfter ? balance.mission.rewards.fullDay : 0);
    const iso = new Date().toISOString();
    this.state = {
      ...this.state,
      missions,
      character: {...this.state.character, meritPoints: Math.max(0, this.state.character.meritPoints + delta)},
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta, reason: target.title, createdAt: iso}],
    };
    return cloneSnapshot(this.state);
  }

  async updateBalanceMock(newAmount: number, note = 'Cập nhật số dư (demo)'): Promise<AppSnapshot> {
    const safeAmount = Math.max(0, Math.round(newAmount));
    const delta = safeAmount - this.state.currentBalance;
    this.state = {
      ...this.state,
      currentBalance: safeAmount,
      goal: {
        ...this.state.goal,
        currentAmount: safeAmount,
        periodSavedAmount: Math.max(0, this.state.goal.periodSavedAmount + Math.max(0, delta)),
      },
      balanceRecords: [
        ...this.state.balanceRecords,
        {
          id: `bal-${Date.now()}`,
          amount: safeAmount,
          delta,
          note,
          recordedAt: new Date().toISOString(),
        },
      ],
    };
    return cloneSnapshot(this.state);
  }

  async collectIdleQiMock(): Promise<AppSnapshot> {
    this.state = {
      ...this.state,
      idleArray: {
        ...this.state.idleArray,
        accumulatedHours: 0,
        pendingCultivationXp: 0,
        lastCollectedAt: new Date().toISOString(),
      },
    };
    return cloneSnapshot(this.state);
  }

  async setTitleMock(id: string | null): Promise<AppSnapshot> {
    if (id && !(this.state.claimedAchievements ?? []).some((c) => c.id === id)) throw new Error('Đạo hữu chưa khai phá danh hiệu này.');
    this.state = {...this.state, equippedTitleId: id};
    return cloneSnapshot(this.state);
  }

  async toggleEquipItemMock(itemId: string): Promise<AppSnapshot> {
    const plan = planEquipToggle(toOwned(this.state.inventory), itemId);
    if (!plan) return cloneSnapshot(this.state);
    const inventory = this.state.inventory.map((inv) =>
      inv.itemId === plan.itemId
        ? {...inv, equipped: plan.equipped}
        : plan.unequip.includes(inv.itemId)
          ? {...inv, equipped: false}
          : inv,
    );
    this.state = {...this.state, inventory, character: {...this.state.character, ...equippedFields(inventory)}};
    return cloneSnapshot(this.state);
  }

  async buyItemMock(itemId: string, qty = 1): Promise<AppSnapshot> {
    const c = this.state.character;
    const free = adminFlags().freeShop;
    const plan = free
      ? planPurchaseMany(itemId, toOwned(this.state.inventory), Number.MAX_SAFE_INTEGER, 'do-kiep', 999, qty)
      : planPurchaseMany(itemId, toOwned(this.state.inventory), c.meritPoints, c.realmKey, c.fullDayStreak7Count, qty);
    if (!plan.ok) throw new Error(plan.error);
    const cost = free ? 0 : plan.cost;
    const now = new Date().toISOString();
    const name = this.state.shopItems.find((i) => i.id === itemId)?.name ?? itemId;
    this.state = {
      ...this.state,
      character: {...c, meritPoints: c.meritPoints - cost},
      inventory: [
        ...this.state.inventory,
        ...plan.items.map((n) => ({itemId: n.item_id, purchasedAt: now, equipped: false, itemType: n.item_type, meta: n.meta})),
      ],
      meritLedger: [
        ...this.state.meritLedger,
        {id: `merit-${Date.now()}`, delta: -cost, reason: `Mua ${name} (demo)`, createdAt: now},
      ],
    };
    return cloneSnapshot(this.state);
  }

  async updateGoalSettingsMock(payload: {
    daoName?: string;
    payDay: number;
    savePercent: number;
    goalName: string;
    goalTarget: number;
    initialBalance: number;
  }): Promise<AppSnapshot> {
    this.state = {
      ...this.state,
      character: {
        ...this.state.character,
        daoName: payload.daoName?.trim() || this.state.character.daoName,
      },
      currentBalance: payload.initialBalance,
      incomeSources: this.state.incomeSources.map((src, idx) =>
        idx === 0 ? {...src, payDay: payload.payDay} : src,
      ),
      goal: {
        ...this.state.goal,
        name: payload.goalName.trim() || this.state.goal.name,
        targetAmount: Math.max(100_000, payload.goalTarget),
        currentAmount: payload.initialBalance,
        savePercent: payload.savePercent,
      },
    };
    return cloneSnapshot(this.state);
  }

  async updateProfileMock(p: {daoName: string; gender: 'nam' | 'nu'; avatarUrl: string | null}): Promise<AppSnapshot> {
    const name = p.daoName.trim().slice(0, 20);
    this.state = {
      ...this.state,
      character: {...this.state.character, daoName: name.length >= 2 ? name : this.state.character.daoName, gender: p.gender, avatarUrl: p.avatarUrl},
    };
    return cloneSnapshot(this.state);
  }

  async receiveIncomeMock(amount: number): Promise<AppSnapshot> {
    const src = this.state.incomeSources[0];
    const amt = Math.max(0, Math.round(amount));
    this.state = {
      ...this.state,
      incomeEvents: [
        ...this.state.incomeEvents,
        {
          id: `inc-${Date.now()}`,
          sourceId: src?.id ?? 'src',
          sourceName: src?.name ?? 'Lương',
          amount: amt,
          suggestedSaveAmount: Math.round(amt * this.state.goal.savePercent),
          receivedAt: new Date().toISOString(),
        },
      ],
    };
    return cloneSnapshot(this.state);
  }

  async breakthroughMock(useHoMach: boolean): Promise<{snapshot: AppSnapshot; result: BreakthroughResult}> {
    const a = adminFlags();
    const plan = planBreakthrough(this.state, useHoMach, outcomeRand(a.breakOutcome), {skipConditions: a.skipConditions});
    if (!plan.ok) throw new Error(plan.error);
    const inventory = this.state.inventory.filter((i) => !plan.consume.includes(i.itemId));
    const c = this.state.character;
    const realm = balance.realms[plan.newRealmIdx];
    const tuvi = c.cultivationXp - plan.tuviLoss;
    const medals = this.state.medals.map((m) =>
      plan.medal && m.id === plan.medal.medalId ? {...m, owned: true, unlockedAt: new Date().toISOString(), fromRealm: plan.newRealmKey} : m,
    );
    const vienMan = plan.success && plan.vienManDone
      ? (this.state.vienMan ?? []).map((v) => (v.realmKey === plan.fromRealm ? {...v, done: true} : v))
      : this.state.vienMan;
    this.state = {
      ...this.state,
      inventory,
      medals,
      vienMan,
      character: {
        ...c,
        realmKey: realm.key,
        realmName: realm.name,
        subRealmName: realmInfo(tuvi, plan.newRealmIdx).subName,
        cultivationXp: tuvi,
      },
    };
    const medalName = plan.medal ? medals.find((m) => m.id === plan.medal!.medalId)?.name ?? null : null;
    return {
      snapshot: cloneSnapshot(this.state),
      result: {success: plan.success, rate: plan.rate, realmName: realm.name, tuviLoss: plan.tuviLoss, medalName, failName: plan.failName, dropped: plan.dropped, vienMan: plan.success && plan.vienManDone},
    };
  }

  async rollVienManMock(): Promise<AppSnapshot> {
    const a = adminFlags();
    const plan = planVienManRoll(this.state, outcomeRand(a.breakOutcome));
    if (plan.ok) this.state = {...this.state, vienMan: [...(this.state.vienMan ?? []), plan.record]};
    return cloneSnapshot(this.state);
  }

  async chooseVienManMock(chosen: boolean): Promise<AppSnapshot> {
    const rec = vienManOf(this.state);
    if (!rec?.hit) throw new Error('Cảnh giới này không có cơ duyên Viên Mãn.');
    this.state = {...this.state, vienMan: (this.state.vienMan ?? []).map((v) => (v === rec ? {...v, chosen} : v))};
    return cloneSnapshot(this.state);
  }

  async useRootPillMock(kind: RootPillKind): Promise<{snapshot: AppSnapshot; result: RootPillResult}> {
    const a = adminFlags();
    const plan = planRootPill(this.state, kind, outcomeRand(a.rootOutcome), {skipConditions: a.skipConditions});
    if (!plan.ok) throw new Error(plan.error);
    const parsed = parseRootKey(plan.newKey)!;
    this.state = {
      ...this.state,
      inventory: this.state.inventory.filter((i) => i.itemId !== plan.consume),
      character: {
        ...this.state.character,
        spiritRootKey: plan.newKey,
        spiritRootName: rootKeyName(plan.newKey),
        qiClass: parsed.qiClass,
        qiGrade: parsed.qiGrade,
      },
    };
    return {snapshot: cloneSnapshot(this.state), result: {success: plan.success, rate: plan.rate, oldKey: plan.oldKey, newKey: plan.newKey}};
  }

  async exportJsonMock(): Promise<string> {
    return JSON.stringify(this.state, null, 2);
  }

  async importJsonMock(rawJson: string): Promise<AppSnapshot> {
    const parsed = JSON.parse(rawJson) as AppSnapshot;
    if (!parsed || !parsed.character || !parsed.goal) {
      throw new Error('Dữ liệu JSON không đúng cấu trúc Tích Tiểu Thành Tiên.');
    }
    this.state = cloneSnapshot(parsed);
    return cloneSnapshot(this.state);
  }

  async resetDemoData(): Promise<AppSnapshot> {
    this.state = createInitialMockSnapshot();
    return cloneSnapshot(this.state);
  }
  async claimAchievementMock(id: string): Promise<{snapshot: AppSnapshot; result: AchievementClaimResult}> {
    const plan = planClaim(this.state, id, Math.random);
    if (!plan.ok) throw new Error(plan.error);
    const iso = new Date().toISOString();
    const def = achievementDef(id)!;
    this.state = {
      ...this.state,
      claimedAchievements: [...(this.state.claimedAchievements ?? []), {id, claimedAt: iso}],
      inventory: [
        ...this.state.inventory,
        ...plan.pills.map((p) => ({itemId: p.item_id, purchasedAt: iso, equipped: false, itemType: 'pill' as const, meta: p.meta})),
      ],
      medals: this.state.medals.map((m) => (plan.medal && m.id === plan.medal.medal_id ? {...m, owned: true, unlockedAt: iso} : m)),
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: plan.merit, reason: 'Thưởng thành tựu', createdAt: iso}],
      character: {...this.state.character, meritPoints: this.state.character.meritPoints + plan.merit},
    };
    return {
      snapshot: cloneSnapshot(this.state),
      result: {
        title: ACHIEVEMENT_TEXT[id]?.title ?? id,
        merit: plan.merit,
        pills: plan.pills.map((p) => shopName(p.meta.pillId)),
        medalName: plan.medal ? def.medal?.name ?? null : null,
        nguyenThanName: this.grantAchievementNguyenThan().map((d) => d.name).join(', ') || achievementRewardNames(id).nguyenThan.join(', ') || null,
        phapBaoName: this.grantAchievementPhapBao().map((d) => d.name).join(', ') || null,
        ngoaiTrangName: this.grantAchievementOutfits().join(', ') || null,
      },
    };
  }

  /** D-40: cấp Nguyên Thần thưởng thành tựu còn thiếu (trả về danh sách vừa cấp). */
  private grantAchievementNguyenThan() {
    const miss = missingAchievementNguyenThan(this.state);
    if (!miss.length) return [];
    const iso = new Date().toISOString();
    const add: NguyenThanOwned[] = miss.map((d) => ({...grantMeta(d, Math.random).nguyenThan, equipped: false, obtainedAt: iso}));
    this.state = {...this.state, nguyenThan: [...(this.state.nguyenThan ?? []), ...add]};
    return miss;
  }

  /** D-57: cấp ngoại trang thưởng thành tựu còn thiếu (trả về tên vừa cấp). */
  private grantAchievementOutfits() {
    const miss = missingAchievementOutfits(this.state);
    if (!miss.length) return [];
    const iso = new Date().toISOString();
    this.state = {
      ...this.state,
      inventory: [...this.state.inventory, ...miss.map((m) => ({itemId: m.itemId, purchasedAt: iso, equipped: false, itemType: 'outfit' as const, meta: null}))],
    };
    return miss.map((m) => shopName(m.itemId));
  }

  /** D-45: cấp Pháp bảo thưởng thành tựu còn thiếu (trả về danh sách vừa cấp). */
  private grantAchievementPhapBao() {
    const miss = missingAchievementPhapBao(this.state);
    if (!miss.length) return [];
    const iso = new Date().toISOString();
    const add = miss.map((d) => phapBaoFromRow({...newPhapBaoRow(d, 'achievement', Math.random), obtained_at: iso})!);
    this.state = {...this.state, phapBao: [...(this.state.phapBao ?? []), ...add]};
    return miss;
  }

  async openPhapBaoBoxMock(qty: number): Promise<{snapshot: AppSnapshot; ids: string[]; tienY?: string | null}> {
    const c = this.state.character;
    const plan = planOpenBox(qty, c.meritPoints, adminFlags().freeShop, Math.random);
    if (!plan.ok) throw new Error(plan.error);
    const iso = new Date().toISOString();
    const add: PhapBaoOwned[] = plan.rows.map((r) => phapBaoFromRow({...r, obtained_at: iso})!);
    this.state = {
      ...this.state,
      character: {...c, meritPoints: c.meritPoints - plan.cost},
      phapBao: [...(this.state.phapBao ?? []), ...add],
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: -plan.cost, reason: `Mở ${plan.rows.length} Bảo Hạp Pháp Bảo (demo)`, createdAt: iso}],
    };
    // D-57: cơ duyên tiên y (giống bản thật).
    const owned = new Set(this.state.inventory.filter((i) => i.itemType === 'outfit').map((i) => i.itemId));
    const tienY = rollTienY(plan.rows.length, owned, c.gender === 'nu' ? 'nu' : 'nam', Math.random);
    if (tienY) this.state = {...this.state, inventory: [...this.state.inventory, {itemId: tienY, purchasedAt: iso, equipped: false, itemType: 'outfit', meta: null}]};
    return {snapshot: cloneSnapshot(this.state), ids: plan.rows.map((r) => r.item_id), tienY};
  }

  /** D-47: giống bản thật — cùng planCp, random crypto. */
  async congPhapMock(a: CpAction): Promise<CpResult> {
    const today = vnDay(Date.now());
    const s = this.state;
    const c = s.character;
    const res = planCp(
      {
        books: s.congPhap ?? [],
        today,
        merit: c.meritPoints,
        free: adminFlags().freeShop,
        qiClass: c.qiClass,
        qiGrade: c.qiGrade,
        tichTieuToday: (s.tichTieu?.days ?? []).includes(today),
        tuSoi: s.cpTuSoi ?? {},
        elements: c.elements,
        daNhapMon: s.cpNhapMon,
      },
      a,
      cryptoRandom,
    );
    if (!res.ok) throw new Error(res.error);
    const p = res.plan;
    const iso = new Date().toISOString();
    const books = (s.congPhap ?? []).filter((b) => !p.deletes.includes(b.itemId)).map((b) => {
      const u = p.updates.find((x) => x.itemId === b.itemId);
      return u ? {...b, ...u.meta.congPhap} : b;
    });
    books.push(...p.inserts.map((r) => cpFromRow({...r, obtained_at: iso})!));
    const dm = p.merits.reduce((x, m) => x + m.delta, 0);
    let ch = {...c, meritPoints: Math.max(0, c.meritPoints + dm)};
    if (p.tuvi) {
      const ri = balance.realms.findIndex((r) => r.key === c.realmKey);
      const tuvi = Math.max(0, c.cultivationXp + p.tuvi);
      ch = {...ch, cultivationXp: tuvi, subRealmName: realmInfo(tuvi, ri).subName};
    }
    this.state = {
      ...s,
      character: ch,
      congPhap: books,
      cpTuSoi: p.tuSoi ?? s.cpTuSoi,
      cpNhapMon: Boolean(s.cpNhapMon || p.nhapMonMark),
      meritLedger: dm ? [...s.meritLedger, {id: `merit-${Date.now()}`, delta: dm, reason: 'Công pháp (demo)', createdAt: iso}] : s.meritLedger,
    };
    return {snapshot: cloneSnapshot(this.state), ids: p.ids, note: p.note, ngoDaoOk: p.ngoDaoOk};
  }

  async equipPhapBaoMock(itemId: string | null): Promise<AppSnapshot> {
    this.state = {...this.state, phapBao: (this.state.phapBao ?? []).map((p) => ({...p, equipped: p.itemId === itemId}))};
    return cloneSnapshot(this.state);
  }

  async spinNguyenThanMock(): Promise<{snapshot: AppSnapshot; id: string}> {
    const plan = planSpin(this.state, Math.random);
    if (!plan.ok) throw new Error(plan.error);
    const owned: NguyenThanOwned = {...plan.meta.nguyenThan, equipped: plan.equip, obtainedAt: new Date().toISOString()};
    this.state = {...this.state, nguyenThan: [...(this.state.nguyenThan ?? []), owned]};
    return {snapshot: cloneSnapshot(this.state), id: plan.def.id};
  }

  async buyNguyenThanMock(id: string): Promise<AppSnapshot> {
    const c = this.state.character;
    const free = adminFlags().freeShop;
    const plan = planBuyNguyenThan(this.state, id, c.meritPoints, free, Math.random);
    if (!plan.ok) throw new Error(plan.error);
    const iso = new Date().toISOString();
    this.state = {
      ...this.state,
      character: {...c, meritPoints: c.meritPoints - plan.cost},
      nguyenThan: [...(this.state.nguyenThan ?? []), {...plan.meta.nguyenThan, equipped: false, obtainedAt: iso}],
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: -plan.cost, reason: `Mua ${plan.def.name} (demo)`, createdAt: iso}],
    };
    return cloneSnapshot(this.state);
  }

  async equipNguyenThanMock(id: string | null): Promise<AppSnapshot> {
    if (id && !nguyenThanDef(id)) throw new Error('Không có Nguyên Thần này.');
    this.state = {...this.state, nguyenThan: (this.state.nguyenThan ?? []).map((n) => ({...n, equipped: n.id === id}))};
    return cloneSnapshot(this.state);
  }
  /** Bản demo: bật admin bằng localStorage `tlt-demo-admin` = '1' (chỉ để thử giao diện). */
  /** D-31: bảng xếp hạng demo = 12 đạo hữu giả + chính mình (nếu đang bật hiện). */
  async getLeaderboard(kind: BxhKind): Promise<BxhResult> {
    const today = vnDate(Date.now());
    const c = this.state.character;
    const show = c.showOnLeaderboard !== false;
    // D-42: Tích Tiểu không tính vào Đạo Tâm Bảng.
    const myDays = this.state.balanceRecords.filter((r) => r.delta > 0 && r.note !== TICH_TIEU_NOTE).map((r) => vnDate(Date.parse(r.recordedAt)));
    const me = {
      userId: 'me',
      daoName: c.daoName,
      gender: c.gender,
      realmKey: c.realmKey,
      rootKey: `${c.qiClass}_${c.qiGrade}`,
      cultivation: c.cultivationXp,
      depositDays: myDays,
    };
    const r = rankPlayers(kind, [...demoPlayers(today), ...(show ? [me] : [])], show ? 'me' : null, today);
    return {...r, hidden: !show};
  }

  async setLeaderboardVisibleMock(show: boolean): Promise<AppSnapshot> {
    this.state = {...this.state, character: {...this.state.character, showOnLeaderboard: show}};
    return cloneSnapshot(this.state);
  }

  async isAdmin(): Promise<boolean> {
    try {
      return localStorage.getItem('tlt-demo-admin') === '1';
    } catch {
      return false;
    }
  }

  async adminActionMock(a: AdminAction): Promise<AppSnapshot> {
    const iso = new Date().toISOString();
    const c = this.state.character;
    const idx = balance.realms.findIndex((r) => r.key === c.realmKey);
    const withTuvi = (tuvi: number, ri: number) => {
      const realm = balance.realms[ri];
      return {...c, realmKey: realm.key, realmName: realm.name, cultivationXp: tuvi, subRealmName: realmInfo(tuvi, ri).subName};
    };
    switch (a.kind) {
      case 'grant-merit':
        this.state = {
          ...this.state,
          character: {...c, meritPoints: c.meritPoints + a.amount},
          meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: a.amount, reason: 'Admin cấp', createdAt: iso}],
        };
        break;
      case 'grant-pills':
        this.state = {
          ...this.state,
          inventory: [
            ...this.state.inventory,
            ...pillRows(a.count, Math.random).map((p) => ({itemId: p.item_id, purchasedAt: iso, equipped: false, itemType: 'pill' as const, meta: p.meta})),
          ],
        };
        break;
      case 'tuvi-next':
        this.state = {...this.state, character: withTuvi(Math.max(c.cultivationXp, tuviTarget(idx)), idx)};
        break;
      case 'set-realm': {
        const ni = Math.max(0, balance.realms.findIndex((r) => r.key === a.realmKey));
        this.state = {...this.state, character: withTuvi(Math.max(c.cultivationXp, balance.realms[ni].threshold), ni)};
        break;
      }
      case 'set-root': {
        const parsed = parseRootKey(a.rootKey);
        if (!parsed) throw new Error('Tư chất không hợp lệ.');
        this.state = {
          ...this.state,
          character: {...c, spiritRootKey: a.rootKey as typeof c.spiritRootKey, spiritRootName: rootKeyName(a.rootKey), ...parsed},
        };
        break;
      }
      case 'add-days':
        this.state = {...this.state, character: {...c, daoAgeDays: c.daoAgeDays + a.days}};
        break;
      case 'set-streak':
        this.state = {...this.state, character: {...c, streakDays: Math.max(0, Math.floor(a.days))}};
        break;
      case 'reset-achievements':
        this.state = {...this.state, claimedAchievements: [], equippedTitleId: null};
        break;
      case 'reset-nguyen-than':
        this.state = {...this.state, nguyenThan: []};
        break;
    }
    return cloneSnapshot(this.state);
  }
  async withdrawMock(amount: number, reasonId: string, useWaiver: boolean): Promise<{snapshot: AppSnapshot; result: WithdrawResult}> {
    const prev = this.state.currentBalance;
    const amt = Math.round(amount);
    if (!(amt > 0)) throw new Error('Nhập số tiền rút lớn hơn 0.');
    if (amt > prev) throw new Error('Số tiền rút lớn hơn số dư hiện có.');
    const minor = amt <= balance.withdraw.minorAdjust;
    const fulfilled = reasonId === 'goal' && this.state.goal.targetAmount > 0 && prev >= this.state.goal.targetAmount;
    const left = this.state.withdrawContext.freeWaiversRemaining;
    if (useWaiver && !minor && !fulfilled && left <= 0) throw new Error('Quý này đã hết lượt miễn phạt.');
    const waived = !minor && !fulfilled && useWaiver;
    const c = this.state.character;
    const idx = Math.max(0, balance.realms.findIndex((r) => r.key === c.realmKey));
    const p =
      minor || fulfilled || waived
        ? 0
        : penalty({tuvi: c.cultivationXp, realmIndex: idx, withdrawn: amt, balanceBefore: prev, hasTho: c.elements.includes('Thổ')}).penalty;
    await this.updateBalanceMock(prev - amt, 'Rút linh thạch (demo)');
    const tuvi = c.cultivationXp - p;
    this.state = {
      ...this.state,
      character: {...this.state.character, cultivationXp: tuvi, subRealmName: realmInfo(tuvi, idx).subName},
      withdrawContext: {...this.state.withdrawContext, freeWaiversRemaining: waived ? left - 1 : left},
    };
    return {snapshot: cloneSnapshot(this.state), result: {amount: amt, penalty: p, fulfilled, waived, minor}};
  }
  async decomposeGearMock(ids: string[]): Promise<{snapshot: AppSnapshot; merit: number; count: number}> {
    const plan = planDecompose(toOwned(this.state.inventory), ids, Math.random);
    if (!plan.ok) throw new Error(plan.error);
    const c = this.state.character;
    this.state = {
      ...this.state,
      inventory: this.state.inventory.filter((i) => !plan.ids.includes(i.itemId)),
      character: {...c, meritPoints: c.meritPoints + plan.merit},
      meritLedger: [...this.state.meritLedger, {id: `merit-${Date.now()}`, delta: plan.merit, reason: 'Phân rã trang bị', createdAt: new Date().toISOString()}],
    };
    return {snapshot: cloneSnapshot(this.state), merit: plan.merit, count: plan.ids.length};
  }

  async discardItemsMock(ids: string[]): Promise<AppSnapshot> {
    const items = [
      ...this.state.inventory.map((i) => ({id: i.itemId, equipped: i.equipped, locked: Boolean(i.meta?.locked)})),
      ...(this.state.phapBao ?? []).map((p) => ({id: p.itemId, equipped: p.equipped, fixed: p.source === 'achievement'})),
    ];
    const plan = planDiscard(items, ids);
    if (!plan.ok) throw new Error(plan.error);
    this.state = {
      ...this.state,
      inventory: this.state.inventory.filter((i) => !plan.ids.includes(i.itemId)),
      phapBao: (this.state.phapBao ?? []).filter((p) => !plan.ids.includes(p.itemId)),
    };
    return cloneSnapshot(this.state);
  }

  async toggleGearLockMock(itemId: string): Promise<AppSnapshot> {
    this.state = {
      ...this.state,
      inventory: this.state.inventory.map((i) => (i.itemId === itemId ? {...i, meta: {...(i.meta ?? {}), locked: !i.meta?.locked}} : i)),
    };
    return cloneSnapshot(this.state);
  }
}
