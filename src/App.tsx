import {ChevronLeft} from 'lucide-react';
import {useEffect} from 'react';
import {BalanceSheetModal} from './components/BalanceSheetModal';
import {BottomNav} from './components/BottomNav';
import {ToastBanner} from './components/ToastBanner';
import {TopBar} from './components/TopBar';
import {needsLogin} from './lib/authGate';
import {supabase} from './lib/supabase';
import {CanhGioiScreen} from './screens/CanhGioiScreen';
import {DongPhuScreen} from './screens/DongPhuScreen';
import {HoSoScreen} from './screens/HoSoScreen';
import {KhaiLinhScreen} from './screens/KhaiLinhScreen';
import {CongPhapScreen} from './screens/CongPhapScreen';
import {NhiemVuScreen} from './screens/NhiemVuScreen';
import {TangBaoCacScreen} from './screens/TangBaoCacScreen';
import {DemoDrawer} from './screens/demo/DemoDrawer';
import {IncomeReceiveModal} from './screens/demo/IncomeReceiveModal';
import {LoginScreen} from './screens/demo/LoginScreen';
import {NewPasswordScreen} from './screens/auth/NewPasswordScreen';
import {BrandHeader} from './components/BrandHeader';
import {OnboardingIntroScreen} from './screens/demo/OnboardingIntroScreen';
import {SetupScreen} from './screens/demo/SetupScreen';
import {SpiritRootTestScreen} from './screens/demo/SpiritRootTestScreen';
import {WithdrawScreen} from './screens/demo/WithdrawScreen';
import {useAppStore, type MainTab} from './store/useAppStore';

const TAB_TITLES: Record<MainTab, string> = {
  'dong-phu': 'Động phủ',
  'nhiem-vu': 'Nhiệm vụ',
  'cong-phap': 'Công pháp',
  'canh-gioi': 'Đột phá',
  'thanh-tuu': 'Thành tựu',
  'tang-bao-cac': 'Tàng Bảo Các',
  'ho-so': 'Hồ sơ',
};

export default function App() {
  const init = useAppStore((s) => s.init);
  const loading = useAppStore((s) => s.loading);
  const authReady = useAppStore((s) => s.authReady);
  const session = useAppStore((s) => s.session);
  const activeTab = useAppStore((s) => s.activeTab);
  const demoScreen = useAppStore((s) => s.demoScreen);
  const setupFlowOpen = useAppStore((s) => s.setupFlowOpen);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const passwordRecovery = useAppStore((s) => s.passwordRecovery);

  useEffect(() => {
    void init();
  }, [init]);

  // D-48: đổi tab thì về đầu trang (trước đây giữ nguyên vị trí cuộn của tab cũ, mở tab mới thấy giữa chừng).
  useEffect(() => {
    window.scrollTo({top: 0});
  }, [activeTab]);

  const hasSupabase = supabase !== null;

  if (hasSupabase && !authReady) {
    return (
      <div className="min-h-dvh w-full bg-[#0E1017] text-[#F3EEE3]">
        <div className="br-nen mx-auto flex min-h-dvh w-full max-w-[480px] flex-col items-center justify-center gap-5 text-sm text-[#EDEAE0]/65">
          <BrandHeader size="md" />
          <span>Đang mở Động phủ...</span>
        </div>
      </div>
    );
  }

  if (needsLogin(hasSupabase, session)) {
    return (
      <div className="min-h-dvh w-full bg-[#0E1017] text-[#F3EEE3]">
        <LoginScreen mode="gate" />
        <ToastBanner />
      </div>
    );
  }

  // D-43: mở từ link đặt lại mật khẩu trong email → đặt mật khẩu mới trước.
  if (session && passwordRecovery) {
    return (
      <div className="min-h-dvh w-full bg-[#0E1017] text-[#F3EEE3]">
        <NewPasswordScreen />
        <ToastBanner />
      </div>
    );
  }

  if (session && setupFlowOpen) {
    return (
      <div className="min-h-dvh w-full bg-[#0E1017] text-[#F3EEE3]">
        <KhaiLinhScreen />
        <ToastBanner />
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-[#0E1017] text-[#F3EEE3]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col border-x border-[#F3EEE3]/8 bg-[#14161F]">
        <TopBar title={TAB_TITLES[activeTab]} />

        <main className="flex-1 pb-24">
          {loading ? (
            <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#F3EEE3]/65">
              Đang khai mở động phủ...
            </div>
          ) : (
            <>
              {activeTab === 'dong-phu' && <DongPhuScreen />}
              {activeTab === 'nhiem-vu' && <NhiemVuScreen />}
              {activeTab === 'cong-phap' && <CongPhapScreen />}
              {activeTab === 'canh-gioi' && (
                <>
                  {/* D-34: Đột phá là màn phụ của Động phủ */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('dong-phu')}
                    className="flex min-h-[44px] items-center gap-1 px-4 pt-3 text-xs font-semibold text-[#3FA38A]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Về Động phủ
                  </button>
                  <CanhGioiScreen />
                </>
              )}
              {activeTab === 'tang-bao-cac' && <TangBaoCacScreen />}
              {activeTab === 'ho-so' && <HoSoScreen />}
            </>
          )}
        </main>

        <BottomNav />
      </div>

      <BalanceSheetModal />
      <DemoDrawer />

      {demoScreen === 'onboarding-intro' && <OnboardingIntroScreen />}
      {demoScreen === 'login' && <LoginScreen />}
      {demoScreen === 'spirit-root-test' && <SpiritRootTestScreen />}
      {demoScreen === 'setup' && <SetupScreen />}
      {demoScreen === 'income-receive' && <IncomeReceiveModal />}
      {demoScreen === 'withdraw' && <WithdrawScreen />}

      <ToastBanner />
    </div>
  );
}
