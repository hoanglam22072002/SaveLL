import {StartScreen} from '../auth/StartScreen';

/** D-43: màn đăng nhập/đăng ký cũ thay bằng màn bắt đầu mới (logo SIU, châm ngôn, 2 tab, quên mật khẩu). */
export function LoginScreen({mode = 'demo'}: {mode?: 'gate' | 'demo'}) {
  return <StartScreen mode={mode} />;
}
