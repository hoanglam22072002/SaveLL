import {averageIncome, cultivationRate, type SpiritRootKey} from './rate';
import {idleGain, type RateSegment} from './idle';
import {penalty} from './penalty';

/** Sự kiện trong nhật ký tu vi (NFR-05). `at` là mili giây theo đồng hồ máy lúc ghi. */
export type CultivationEvent =
  | {type: 'balance'; at: number; balance: number}
  | {type: 'buff'; at: number; buff: number}
  | {type: 'income'; at: number; amount: number}
  | {type: 'collect'; at: number}
  | {type: 'penalty'; at: number; withdrawn: number}
  | {type: 'realm'; at: number; realmIndex: number};

export interface CultivationState {
  tuvi: number;
  realmIndex: number;
  rootKey: SpiritRootKey;
  hasTho: boolean;
  balance: number;
  buff: number;
  /** Các khoản thu (cũ → mới), dùng tính TN_tb. */
  incomes: number[];
  /** Các đoạn tốc độ kể từ lần thu trước. */
  segments: RateSegment[];
  lastCollectAt: number;
  lastSeenAt: number;
}

/** Trạng thái ban đầu khi lập nhân vật lúc `at`. */
export function initialState(
  at: number,
  rootKey: SpiritRootKey,
  hasTho: boolean,
): CultivationState {
  return {
    tuvi: 0,
    realmIndex: 0,
    rootKey,
    hasTho,
    balance: 0,
    buff: 0,
    incomes: [],
    segments: [{from: at, rate: 0}],
    lastCollectAt: at,
    lastSeenAt: at,
  };
}

function currentRate(s: CultivationState): number {
  return cultivationRate({
    balance: s.balance,
    avgIncome: averageIncome(s.incomes),
    rootKey: s.rootKey,
    buff: s.buff,
  });
}

/**
 * Mở đoạn tốc độ mới sau khi số dư/buff/thu nhập đổi.
 * Đoạn mới bắt đầu từ max(at, lastSeenAt): đồng hồ lùi không áp tốc độ mới ngược về quá khứ (BR-14).
 */
function reopenSegment(s: CultivationState, at: number): CultivationState {
  const from = Math.max(at, s.lastSeenAt);
  const kept = s.segments.filter((seg) => seg.from < from);
  return {...s, segments: [...kept, {from, rate: currentRate(s)}], lastSeenAt: from};
}

/** Áp một sự kiện, trả trạng thái mới (không sửa trạng thái cũ). */
export function applyEvent(state: CultivationState, e: CultivationEvent): CultivationState {
  switch (e.type) {
    case 'balance':
      return reopenSegment({...state, balance: e.balance}, e.at);
    case 'buff':
      return reopenSegment({...state, buff: e.buff}, e.at);
    case 'income':
      return reopenSegment({...state, incomes: [...state.incomes, e.amount]}, e.at);
    case 'collect': {
      const r = idleGain({
        segments: state.segments,
        lastCollectAt: state.lastCollectAt,
        lastSeenAt: state.lastSeenAt,
        now: e.at,
      });
      if (r.clockRewound) return state;
      return {
        ...state,
        tuvi: state.tuvi + r.gain,
        segments: [{from: e.at, rate: currentRate(state)}],
        lastCollectAt: e.at,
        lastSeenAt: r.lastSeenAt,
      };
    }
    case 'penalty': {
      const p = penalty({
        tuvi: state.tuvi,
        realmIndex: state.realmIndex,
        withdrawn: e.withdrawn,
        balanceBefore: state.balance,
        hasTho: state.hasTho,
      });
      return {...state, tuvi: p.tuviAfter, lastSeenAt: Math.max(state.lastSeenAt, e.at)};
    }
    case 'realm':
      return {...state, realmIndex: e.realmIndex, lastSeenAt: Math.max(state.lastSeenAt, e.at)};
  }
}

/** Tính lại trạng thái từ nhật ký (NFR-05, INV-06). */
export function replay(
  initial: CultivationState,
  events: readonly CultivationEvent[],
): CultivationState {
  return events.reduce(applyEvent, initial);
}
