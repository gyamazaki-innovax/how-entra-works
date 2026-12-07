// 第37章 Microsoft Authenticator の図（svgfig の型による定義）。
// 作図の道具 tools/svgfig は murasamelabo/how-ad-works のもの（MIT ライセンス）。
const ID = n => `37-microsoft-authenticator-${String(n).padStart(2, '0')}`;
const OK = (t, d = '') => ({ title: t, detail: d, tone: 'ok' });
const NG = (t, d = '') => ({ title: t, detail: d, tone: 'ng' });
const NO = '—';

export const figures = [
  // 図37-1
  { id: ID(1), title: 'Authenticator という1つのアプリの中身', message: '認証方法としては4つの別々の資格情報。加えて、認証以外の役割を2つ持つ',
    blocks: [{ type: 'grid', groups: [
      { title: '4つの資格情報（別々に登録され、別々に許可される）', cols: 4, rowHeight: 112, items: [
        { name: 'プッシュ通知', detail: 'パスワードのあとの\n第2要素', icon: 'bell' },
        { name: '確認コード（TOTP）', detail: '30秒ごとに変わる\n6桁のコード', icon: 'timer' },
        { name: '電話によるサインイン', detail: 'パスワードを使わない\n通知でのサインイン', icon: 'smartphone' },
        { name: 'パスキー', detail: 'デバイスに固定された\nフィッシングに強い方法', icon: 'key-round' }] },
      { title: '認証以外の2つの役割', cols: 4, rowHeight: 112, items: [
        { name: '認証ブローカー', detail: 'モバイル アプリ間の\nシングル サインオン', icon: 'network' },
        { name: 'デバイスの登録', detail: 'スマートフォンを\nEntra ID に登録する', icon: 'monitor' }] }
    ] }],
    footer: '「Authenticator を入れてある」だけでは、どの資格情報が使えるのかは分からない', footerStrong: true },

  // 図37-2
  { id: ID(2), title: '4つの資格情報の違い', message: '同じアプリでも、使える場面と強さが違う',
    blocks: [{ type: 'matrix', labelWidth: 200, rowHeight: 72, columns: [
      { title: 'プッシュ通知', icon: 'bell' }, { title: '確認コード', icon: 'timer' }, { title: '電話による\nサインイン', icon: 'smartphone' }, { title: 'パスキー', icon: 'key-round' }],
      rows: [
        { title: '第1要素', cells: [NO, NO, OK('使える'), OK('使える')] },
        { title: '第2要素（MFA）', cells: [OK('使える'), OK('使える'), NO, OK('使える')] },
        { title: 'パスワード リセット', cells: [OK('使える'), OK('使える'), NO, NO] },
        { title: 'フィッシングへの強さ', cells: ['強くない', '強くない', NG('強くない', 'パスワードレスだが\n通知の承認に頼る'), OK('強い', 'サインイン先の\nドメインに結び付く')] },
        { title: 'スマートフォンの通信', cells: ['必要', OK('不要', 'オフラインで動く'), '必要', '同じ端末なら不要\n別の端末なら Bluetooth と通信'] },
        { title: '追加の前提', cells: ['なし', 'なし', 'デバイスの登録', 'iOS 17 以降\nAndroid 14 以降'] }
      ] }],
    footer: 'フィッシングに強いMFAを求める認証強度を満たせるのは、4つのうちパスキーだけ', footerStrong: true },

  // 図37-3
  { id: ID(3), title: 'プッシュ通知と番号の一致の流れ', message: '画面に出た番号を、スマートフォン側で入力する。通知を押すだけでは承認できない',
    blocks: [{ type: 'lanes', lanes: [{ id: 'p', title: 'サインインする端末', icon: 'monitor' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }, { id: 'a', title: 'Authenticator', icon: 'smartphone' }],
      steps: [
        { id: 'p0', lane: 'p', row: 0, title: 'パスワードを入力', detail: '第1要素' },
        { id: 'e0', lane: 'e', row: 0, title: 'MFAが必要と判定', detail: '番号を作る' },
        { id: 'p1', lane: 'p', row: 1, title: '番号が表示される', detail: '2桁の数字' },
        { id: 'e1', lane: 'e', row: 1, title: '通知を送る', detail: 'スマートフォンへ' },
        { id: 'a1', lane: 'a', row: 1, title: '通知を受け取る', detail: 'アプリ名・場所を表示\n（設定している場合）' },
        { id: 'e2', lane: 'e', row: 2, title: '番号を照合する', detail: '一致すれば承認' },
        { id: 'a2', lane: 'a', row: 2, title: '番号を入力する', detail: '生体認証か PIN で確定' },
        { id: 'p3', lane: 'p', row: 3, title: 'サインイン完了', detail: 'mfa を含むトークン', tone: 'ok' },
        { id: 'e3', lane: 'e', row: 3, title: 'トークンを発行', detail: '' }
      ],
      links: [
        { from: 'p0', to: 'e0', label: 'サインイン', n: '1' }, { from: 'e0', to: 'e1' },
        { from: 'e1', to: 'p1', label: '番号', n: '2', dy: -10 }, { from: 'e1', to: 'a1', label: '通知', n: '3', dy: 10 },
        { from: 'a1', to: 'a2' }, { from: 'a2', to: 'e2', label: '番号と承認', n: '4' }, { from: 'e2', to: 'e3' },
        { from: 'e3', to: 'p3', label: 'トークン', n: '5' }
      ] }],
    footer: '番号を知っているのは、サインイン画面を見ている人だけ。離れた場所の攻撃者が出した通知は、番号が分からず承認できない' },

  // 図37-4
  { id: ID(4), title: '通知を守る4つの仕組み', message: '無効にできないものと、管理者が有効にするものがある',
    blocks: [{ type: 'matrix', labelWidth: 230, rowHeight: 76, columns: [{ title: '何をするか', icon: 'shield-check' }, { title: '既定の状態', icon: 'settings' }],
      rows: [
        { title: '番号の一致', cells: ['画面の番号をアプリに入力させる\n押し間違いによる承認を防ぐ', OK('常に有効', '管理者もユーザーも無効にできない')] },
        { title: 'アプリケーション名の表示', cells: ['どのアプリへのサインインかを\n通知に表示する', { title: 'Microsoft 管理（実際は無効）', detail: '有効にするには管理者の設定が要る', tone: 'warn' }] },
        { title: '地理的な場所の表示', cells: ['サインイン元の IP アドレスから\n推定した場所を表示する', { title: 'Microsoft 管理（実際は無効）', detail: '有効にするには管理者の設定が要る', tone: 'warn' }] },
        { title: '疑わしいアクティビティの報告', cells: ['身に覚えのない通知を報告すると\nユーザー リスクが「高」になる', { title: 'Microsoft 管理（実際は無効）', detail: '有効にするには管理者の設定が要る', tone: 'warn' }] }
      ] }],
    footer: 'アプリ名と場所の表示は、NPS 拡張機能と AD FS では使えない' },

  // 図37-5
  { id: ID(5), title: 'プッシュ通知と、電話によるサインインの違い', message: '見た目は似ているが、パスワードを使うかどうかと、登録の前提が違う',
    blocks: [{ type: 'compare', panels: [
      { title: 'プッシュ通知（MFA）', sub: 'パスワードのあとの第2要素', flow: [
        { title: 'ユーザー名とパスワードを入力する', detail: '第1要素はパスワード', icon: 'lock' },
        { title: '番号を Authenticator に入力する', detail: '第2要素として承認する', icon: 'bell' }],
        result: { title: '登録の前提はアプリの追加だけ', detail: 'デバイスの登録は要らない' } },
      { title: '電話によるサインイン（パスワードレス）', sub: 'パスワードを入力しない', flow: [
        { title: 'ユーザー名だけを入力する', detail: 'パスワードの欄は出ない', icon: 'log-in' },
        { title: '番号を Authenticator に入力する', detail: '生体認証か PIN で確定する', icon: 'smartphone' }],
        result: { title: 'スマートフォンのデバイス登録が要る', detail: 'サインインするテナントごとに登録する' } }
    ] }],
    footer: 'どちらも通知の承認に頼るので、フィッシングに強い方法としては扱われない' },

  // 図37-6
  { id: ID(6), title: '電話によるサインインが使えるようになるまで', message: '3つの段階がそろって、はじめてパスワードなしでサインインできる',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: 'ポリシーで許可する', detail: '認証モードを「任意」または\n「パスワードレス」にする' },
      { title: 'アカウントをアプリに追加する', detail: 'セキュリティ情報から登録する\nまたは一時アクセス パスで直接' },
      { title: 'アプリで有効にする', detail: '「電話によるサインインを設定」\nこのときデバイスが登録される', tone: 'ok' }
    ] }],
    footer: '段階3まで終えていないユーザーは、プッシュ通知（MFA）しか使えない。登録状況では別の方法として表示される' },

  // 図37-7
  { id: ID(7), title: 'Authenticator にパスキーを登録する3つの経路', message: '構成証明を強制しているテナントでは、使える経路が限られる',
    blocks: [{ type: 'matrix', labelWidth: 270, rowHeight: 84, columns: [{ title: '手順', icon: 'list-checks' }, { title: '構成証明を強制している場合', icon: 'shield-check' }],
      rows: [
        { title: 'Authenticator から登録する\n（推奨）', cells: ['アプリでアカウントにサインインし\n「パスキーを作成」を選ぶ', OK('登録できる')] },
        { title: 'セキュリティ情報から始める', cells: ['ブラウザーで方法を追加し\nアプリに移って作成を完了する', OK('登録できる', '作成はアプリの中で行われる')] },
        { title: 'WebAuthn の流れで登録する\n（別の端末から・クロスデバイス）', cells: ['「問題がありますか」から進む\nQR コードと Bluetooth を使う', NG('登録できない', 'アプリの正当性を確かめられない')] }
      ] }],
    footer: 'パスキーはデバイスに固定され、同期もバックアップもされない。機種変更のたびに作り直す' },

  // 図37-8
  { id: ID(8), title: 'Authenticator の設定と、Microsoft 管理の実際の値', message: '「Microsoft 管理」は設定ごとに有効か無効かが違い、時期によって変わる',
    blocks: [{ type: 'matrix', labelWidth: 400, rowHeight: 60, columns: [{ title: '決めること', icon: 'settings' }, { title: 'Microsoft 管理のときの値', icon: 'toggle-right' }],
      rows: [
        { title: '認証モード', cells: ['任意 ／ プッシュ ／ パスワードレス', '（該当しない。既定は「任意」）'] },
        { title: 'Microsoft Authenticator OTP の使用を許可', cells: ['アプリの確認コードを使わせるか', '（該当しない）'] },
        { title: 'アプリケーション名の表示', cells: ['通知にアプリ名を出すか', '無効'] },
        { title: '地理的な場所の表示', cells: ['通知に場所を出すか', '無効'] },
        { title: 'コンパニオン アプリ（Authenticator Lite）', cells: ['Outlook モバイルでのMFAを許すか', { title: '有効', detail: '', tone: 'warn' }] },
        { title: '疑わしいアクティビティの報告', cells: ['ポリシー全体の設定', '無効'] },
        { title: 'システム優先のMFA', cells: ['ポリシー全体の設定（第36章）', { title: '有効', detail: '', tone: 'warn' }] },
        { title: '登録キャンペーン', cells: ['ポリシー全体の設定（第36章）', { title: '有効', detail: '', tone: 'warn' }] }
      ] }],
    footer: '何も設定していないテナントでは、Authenticator Lite は有効、アプリ名と場所の表示は無効になっている', footerStrong: true },

  // 図37-9
  { id: ID(9), title: 'スマートフォンの中に作られるもの', message: '資格情報ごとに、作られるものと保管場所が違う',
    blocks: [{ type: 'bands', rows: [
      { title: '通知による認証', note: 'プッシュ通知と\n電話によるサインイン', items: [
        { name: '秘密鍵', detail: 'ハードウェアで保護された領域\n（Secure Enclave、Keystore）', icon: 'lock' },
        { name: '通知の宛先', detail: 'Apple と Google の\n通知サービスを経由して届く', icon: 'bell' }] },
      { title: '確認コード', note: '共有の秘密を使う', items: [
        { name: 'シード（秘密の値）', detail: '登録のときに Entra ID が作り\nアプリに渡す', icon: 'timer' },
        { name: '時刻', detail: 'シードと時刻からコードを計算する\n通信は要らない', icon: 'clock' }] },
      { title: 'パスキー', note: 'FIDO2 の鍵のペアを使う', items: [
        { name: '秘密鍵', detail: 'iOS：Secure Enclave\nAndroid：セキュア エレメントか TEE', icon: 'key-round' },
        { name: 'サインイン先の情報', detail: '登録したドメインにしか\n応答しない', icon: 'globe' }] },
      { title: 'デバイスの登録', note: '電話によるサインインなどに必要', items: [
        { name: 'デバイスの証明書', detail: 'Entra ID のデバイス オブジェクトに\n対応する', icon: 'monitor' }] }
    ] }],
    footer: 'Android は、保護されたハードウェアがない端末ではパスキーを登録できない' },

  // 図37-10
  { id: ID(10), title: '番号の一致が使えない経路', message: '画面に番号を出せない経路では、別の動作になる',
    blocks: [{ type: 'verdicts', head: ['経路', '動作'], rows: [
      { cause: '通常のサインイン、パスワード リセット、登録', detail: 'ブラウザーやアプリのサインイン画面', icon: 'monitor', ok: true, verdict: '番号の一致', vdetail: '常に求められる' },
      { cause: 'NPS 拡張機能（VPN など、RADIUS 経由）', detail: 'バージョン 1.2.2216.1 以降', icon: 'server', ok: false, verdict: '確認コードの入力に変わる', vdetail: 'コードを登録していない人は「承認／拒否」のまま' },
      { cause: 'AD FS アダプター', detail: '更新プログラムを適用したサーバー', icon: 'server', ok: true, verdict: '番号の一致', vdetail: '未適用のサーバーでは「承認／拒否」のまま' },
      { cause: 'スマートウォッチ', detail: 'Apple Watch、Android のウェアラブル', icon: 'watch', ok: false, verdict: '承認できない', vdetail: 'スマートフォン本体で承認する' }
    ] }],
    footer: 'VPN が確認コードの入力に対応していない場合、レジストリの設定で「承認／拒否」に戻せる。安全性は下がる' },

  // 図37-11
  { id: ID(11), title: '通知が出ないのは、故障とは限らない', message: 'わざと出さない場合と、届けられない場合がある',
    blocks: [{ type: 'verdicts', head: ['状況', '起きること'], rows: [
      { cause: '異常と判定されたサインイン', detail: '見慣れない場所などからの要求（2023年8月から）', icon: 'triangle-alert', ok: false, verdict: '通知を出さない', vdetail: 'アプリを開いて更新すると、要求が表示される' },
      { cause: '応答していない要求が残っている', detail: '電話によるサインインの場合', icon: 'history', ok: false, verdict: 'パスワードの入力だけが出る', vdetail: 'アプリを開いて、残っている要求に応答する' },
      { cause: '中国国内の Android 端末', detail: 'Google のサービスが使えない', icon: 'globe', ok: false, verdict: '通知が届かない', vdetail: '確認コードなど、別の方法を用意する' },
      { cause: 'UPN を変更したあと', detail: 'アプリには古い UPN のアカウントが残る', icon: 'user', ok: false, verdict: '通知が届かないことがある', vdetail: '確認コードを使うか、アプリで通知を確認する' }
    ] }],
    footer: '確認コードは通信を使わないので、通知が届かないときの代わりになる。プッシュ通知を設定すると、コードも自動で使えるようになる' },

  // 図37-12
  { id: ID(12), title: '身に覚えのない通知を報告したときの流れ', message: 'ユーザーの報告が、ID Protection のリスクとして扱われる',
    blocks: [{ type: 'lanes', lanes: [{ id: 'x', title: '攻撃者', icon: 'triangle-alert' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }, { id: 'u', title: 'ユーザー（Authenticator）', icon: 'smartphone' }],
      steps: [
        { id: 'x0', lane: 'x', row: 0, title: '盗んだパスワードを入力', detail: '', tone: 'ng' },
        { id: 'e0', lane: 'e', row: 0, title: 'MFAを要求する', detail: '通知を送る' },
        { id: 'u0', lane: 'u', row: 0, title: '通知を受け取る', detail: '自分は操作していない' },
        { id: 'e1', lane: 'e', row: 1, title: 'リスクを記録する', detail: 'ユーザー リスク：高\n検出：ユーザーによる報告' },
        { id: 'u1', lane: 'u', row: 1, title: '拒否して報告する', detail: '「いいえ、私ではありません」' },
        { id: 'x2', lane: 'x', row: 2, title: 'サインインできない', detail: '', tone: 'ok' },
        { id: 'e2', lane: 'e', row: 2, title: 'リスク ポリシーが働く', detail: 'ブロック、または\nパスワードの変更を要求' }
      ],
      links: [
        { from: 'x0', to: 'e0', label: 'サインイン', n: '1' }, { from: 'e0', to: 'u0', label: '通知', n: '2' },
        { from: 'u0', to: 'u1' }, { from: 'u1', to: 'e1', label: '報告', n: '3' }, { from: 'e1', to: 'e2' },
        { from: 'e2', to: 'x2', label: '拒否', n: '4' }
      ] }],
    footer: 'リスク ポリシーには P2 が要る。P1 でも、リスク検出のレポートとログには記録される' },

  // 図37-13
  { id: ID(13), title: 'Authenticator と Authenticator Lite', message: 'Outlook モバイルの中で動く簡易版は、できることが限られる',
    blocks: [{ type: 'matrix', labelWidth: 250, rowHeight: 60, columns: [{ title: 'Microsoft Authenticator', icon: 'smartphone' }, { title: 'Authenticator Lite（Outlook）', icon: 'mail' }],
      rows: [
        { title: 'プッシュ通知（番号の一致）', cells: [OK('使える'), OK('使える')] },
        { title: '確認コード', cells: [OK('使える'), OK('使える')] },
        { title: 'アプリ名・場所の表示', cells: ['設定すれば表示される', NG('表示されない')] },
        { title: '電話によるサインイン', cells: [OK('使える'), NG('使えない')] },
        { title: 'パスキー', cells: [OK('使える'), NG('使えない')] },
        { title: 'パスワード リセット', cells: [OK('使える'), 'コードは使える\n通知はエラーになる'] },
        { title: '認証ブローカー', cells: [OK('なれる'), NG('なれない')] },
        { title: '登録する場所', cells: ['セキュリティ情報、またはアプリ', 'Outlook モバイルの中だけ'] }
      ] }],
    footer: '同じ端末に Authenticator があると、Lite の登録は促されない。Microsoft 管理の既定では有効になっている' },

  // 図37-14
  { id: ID(14), title: '認証以外の役割：ブローカーとデバイスの登録', message: 'Authenticator を消すと、MFAのほかにも影響が出る',
    blocks: [{ type: 'grid', groups: [{ title: 'Authenticator に依存するもの', cols: 3, rowHeight: 120, items: [
      { name: 'アプリ間のシングル サインオン', detail: 'ブローカーがトークンを仲介する\nアプリごとのサインインが要らない', icon: 'network' },
      { name: 'デバイスを使った条件付きアクセス', detail: 'ブローカーがデバイスの証明書を\n提示する', icon: 'list-checks' },
      { name: 'アプリ保護ポリシー', detail: 'iOS は Authenticator が\nブローカーとして必要', icon: 'shield-check' },
      { name: '電話によるサインイン', detail: 'デバイスの登録が前提', icon: 'smartphone' },
      { name: 'Intune の利用', detail: 'デバイスの登録が前提になる', icon: 'monitor' },
      { name: 'GPS の場所による条件付きアクセス', detail: '場所の共有を Authenticator が行う\n位置の偽装は拒否する', icon: 'map-pin' }
    ] }] }],
    footer: 'Android では、ポータル サイト アプリもブローカーになれる。iOS では Authenticator だけ' },

  // 図37-15
  { id: ID(15), title: '機種変更のときに引き継がれるもの', message: '資格情報は新しい端末へ移せない。旧端末があるうちに登録し直す',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: '旧端末でMFAを行う', detail: '新端末の登録には\n既存の方法での認証が要る' },
      { title: '新端末を登録する', detail: 'プッシュ通知、電話によるサインイン\nパスキーをそれぞれ設定し直す' },
      { title: '旧端末の登録を消す', detail: 'セキュリティ情報から削除する\nデバイスの登録も片づける', tone: 'ok' }
    ] }],
    footer: '旧端末を先に手放すと、管理者による一時アクセス パスの発行が必要になる（第43章）', footerStrong: true },

  // 図37-16
  { id: ID(16), title: 'Authenticator に関する主な変更', message: '日付の入った仕様は変わっていく。いつ時点の動作かを確かめる',
    blocks: [{ type: 'matrix', labelWidth: 220, columns: [{ title: '変更', icon: 'history' }],
      rows: [
        { title: '2023年1月', cells: ['iOS 版から Apple Watch 用のアプリがなくなる'] },
        { title: '2023年5月8日', cells: ['プッシュ通知の番号の一致が、全ユーザーで有効になる'] },
        { title: '2023年8月', cells: ['異常と判定されたサインインでは、通知を出さなくなる'] },
        { title: '2025年3月1日', cells: ['旧来の「不正アクセスのアラート」「ユーザーのブロック／ブロック解除」「通知」を廃止\n「疑わしいアクティビティの報告」に置き換え'] },
        { title: '2026年2月〜6月', cells: ['脱獄・root 化した端末の検出を段階的に導入。6月に一般提供\n該当する端末では、職場または学校アカウントを使えない'] },
        { title: '2026年9月1日', cells: ['パスキーが既定の方法になる。登録キャンペーンがパスキーの登録を促す（第36章）'] },
        { title: '2027年2月1日', cells: ['SMS・音声通話の提供終了が始まる。Authenticator が主な代替になる（第36章）'] }
      ] }] },

  // 図37-17
  { id: ID(17), title: '症状から原因をたどる', message: '問い合わせの症状ごとに、最初に確認する場所が決まっている',
    blocks: [{ type: 'matrix', labelWidth: 380, columns: [{ title: '最初に確認すること', icon: 'search' }, { title: '関係する仕組み', icon: 'settings' }],
      rows: [
        { title: '通知が来ない', cells: ['アプリを開いて更新すると要求が出るか\n端末の通知の設定と通信', '異常なサインインの通知抑止'] },
        { title: 'VPN で番号ではなく\nコードを求められる', cells: ['NPS 拡張機能のバージョン\nユーザーが確認コードを登録しているか', 'NPS 拡張機能'] },
        { title: 'パスワードなしの\nサインインが選べない', cells: ['アプリで「電話によるサインイン」を\n有効にしたか。認証モードは何か', '電話によるサインイン'] },
        { title: 'Authenticator があるのに\n認証強度を満たせない', cells: ['登録しているのがパスキーか\nプッシュ通知だけか', '資格情報の種類'] },
        { title: 'パスキーを登録できない', cells: ['OS のバージョン、パスキー プロファイル\n構成証明とクロスデバイス登録', 'パスキー、構成証明'] },
        { title: '機種変更したら\nサインインできない', cells: ['新端末で登録し直したか\n旧端末は残っているか', 'デバイスへの固定'] }
      ] }] }
];
