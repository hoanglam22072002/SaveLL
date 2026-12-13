// Lựa chọn xem thử ngoại hình trong chế độ demo (US-37). Không lưu, không ảnh hưởng dữ liệu thật.
import {create} from 'zustand';
import type {RealmKey} from '../types';
import type {Gender, OutfitId} from '../config/ngoaiHinh';

interface NgoaiHinhDemoState {
  gender: Gender | null;
  realmKey: RealmKey | null;
  outfitId: OutfitId | null;
  setGender: (g: Gender) => void;
  setRealmKey: (r: RealmKey | null) => void;
  setOutfitId: (o: OutfitId) => void;
}

export const useNgoaiHinhDemo = create<NgoaiHinhDemoState>((set) => ({
  gender: null,
  realmKey: null,
  outfitId: null,
  setGender: (gender) => set({gender}),
  setRealmKey: (realmKey) => set({realmKey}),
  setOutfitId: (outfitId) => set({outfitId}),
}));
