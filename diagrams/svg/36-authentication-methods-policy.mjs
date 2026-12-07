// 第36章 認証方法ポリシーと登録の図（svgfig の型による定義）。
// 作図の道具 tools/svgfig は murasamelabo/how-ad-works のもの（MIT ライセンス）。
const ID = n => `36-authentication-methods-policy-${String(n).padStart(2, '0')}`;
const OK = t => ({ title: t, detail: '', tone: 'ok' });
const NO = '—';
const END = { title: '提供終了へ', detail: '2027年2月から', tone: 'ng' };

export const figures = [
  // 図36-1
  { id: ID(1), title: '認証方法を3つの段階に分ける', message: '「許可されているか」「登録されているか」「サインインで使われるか」は、別々の場所で決まる',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: '許可（ポリシー）', detail: '管理者が、どの方法を\n誰に使わせるかを決める' },
      { title: '登録（ユーザー）', detail: 'ユーザーが、許可された方法を\n自分のアカウントに登録する' },
      { title: '使用（サインイン）', detail: '登録済みの方法の中から\nその場で使う方法が選ばれる' }
    ] }],
    footer: '許可されていても登録がなければ使えない。登録が残っていても、許可が外れれば使えない', footerStrong: true },

  // 図36-2
  { id: ID(2), title: '認証方法に関わる設定の全体図', message: '設定は1か所ではない。何を決める設定なのかで4つに分ける',
    blocks: [{ type: 'bands', rows: [
      { title: '使える方法を決める', note: '許可の段階', items: [
        { name: '認証方法ポリシー', detail: '現在の管理場所\n方法ごとに対象を指定', icon: 'list-checks' },
        { name: '旧MFAポリシー', detail: 'ユーザーごとのMFAの\nサービス設定', icon: 'history' },
        { name: '旧SSPRポリシー', detail: 'パスワード リセットの\n認証方法', icon: 'history' }] },
      { title: '登録を始めさせる', note: '登録の段階', items: [
        { name: 'MFAを要求する仕組み', detail: '条件付きアクセス、既定値群\nユーザーごとのMFA', icon: 'shield-check' },
        { name: 'MFA登録ポリシー', detail: 'ID Protection（P2）', icon: 'triangle-alert' },
        { name: 'SSPRの登録の強制', detail: 'サインイン時に登録を要求', icon: 'key-round' },
        { name: '登録キャンペーン', detail: 'より強い方法への\n乗り換えを促す', icon: 'megaphone' }] },
      { title: '登録の操作を守る', note: '登録の段階', items: [
        { name: '登録前の強い認証', detail: '登録済みのユーザーは\nMFAのあとで変更できる', icon: 'lock' },
        { name: '条件付きアクセス', detail: 'ユーザー操作\n「セキュリティ情報の登録」', icon: 'list-checks' },
        { name: '一時アクセス パス', detail: '最初の登録のための\n期限付きのパスコード', icon: 'clock' }] },
      { title: '提示する方法を決める', note: '使用の段階', items: [
        { name: 'システム優先のMFA', detail: '登録済みの中で\n最も安全な方法を提示', icon: 'shield-check' },
        { name: 'ユーザーの既定の方法', detail: 'システム優先が\n無効のときに使われる', icon: 'user' },
        { name: '認証強度', detail: '条件付きアクセスで\n方法を限定（第41章）', icon: 'settings' }] }
    ] }] },

  // 図36-3
  { id: ID(3), title: '認証方法ポリシーの中身', message: '方法ごとの設定と、ポリシー全体の設定の2層でできている',
    blocks: [{ type: 'grid', groups: [
      { title: '方法ごとに決めること（Authenticator、パスキー、SMS など、方法の数だけある）', cols: 4, rowHeight: 104, items: [
        { name: '有効・無効', detail: 'この方法を\nテナントで使うか', icon: 'toggle-right' },
        { name: '対象', detail: 'すべてのユーザー\nまたは指定したグループ', icon: 'users' },
        { name: '除外', detail: '対象から外すグループ', icon: 'user' },
        { name: '方法に固有の設定', detail: '認証モード、番号の一致\n許可するキーの種類など', icon: 'settings' }] },
      { title: 'ポリシー全体で決めること', cols: 4, rowHeight: 104, items: [
        { name: '移行の状態', detail: '旧ポリシーを\n尊重するか無視するか', icon: 'history' },
        { name: '登録キャンペーン', detail: '登録を促す対象と\n先送りの回数', icon: 'megaphone' },
        { name: 'システム優先のMFA', detail: '最も安全な方法を\n先に提示するか', icon: 'shield-check' },
        { name: '疑わしいアクティビティの報告', detail: '身に覚えのない要求を\nユーザーが報告できるか', icon: 'triangle-alert' }] }
    ] }],
    footer: '対象に個別のユーザーは指定できない。グループで指定する' },

  // 図36-4
  { id: ID(4), title: '方法ごとの用途', message: '同じ「認証方法」でも、サインインの第1要素、MFAの第2要素、パスワード リセットのどれに使えるかが違う',
    blocks: [{ type: 'matrix', labelWidth: 300, rowHeight: 52, columns: [
      { title: '第1要素', icon: 'log-in' }, { title: '第2要素（MFA）', icon: 'shield-check' }, { title: 'パスワード リセット', icon: 'key-round' }],
      rows: [
        { title: 'パスキー（FIDO2）', cells: [OK('使える'), OK('使える'), NO] },
        { title: 'Windows Hello for Business', cells: [OK('使える'), OK('使える'), NO] },
        { title: '証明書ベースの認証', cells: [OK('使える'), OK('使える'), NO] },
        { title: 'Authenticator（パスワードレス）', cells: [OK('使える'), NO, NO] },
        { title: 'Authenticator（プッシュ通知）', cells: [NO, OK('使える'), OK('使える')] },
        { title: 'ソフトウェア OATH トークン', cells: [NO, OK('使える'), OK('使える')] },
        { title: 'メール OTP', cells: [NO, 'ゲストのサインインと\nパスワード リセットのみ', OK('使える')] },
        { title: '一時アクセス パス', cells: [OK('使える'), OK('使える'), NO] },
        { title: 'パスワード', cells: [OK('使える'), NO, NO] },
        { title: 'SMS・音声通話', cells: [END, END, END] }
      ] }],
    footer: 'SMSと音声通話がなくなると、パスワード リセットに使える方法は Authenticator、OATH トークン、メール OTP になる', footerStrong: true },

  // 図36-5
  { id: ID(5), title: '旧来の2つのポリシー', message: 'MFA用とパスワード リセット用で、方法の一覧を別々に持っていた',
    blocks: [{ type: 'compare', panels: [
      { title: '旧MFAポリシー', sub: 'ユーザーごとのMFAのサービス設定', flow: [
        { title: '場所', detail: '多要素認証 ＞ クラウドベースの\n多要素認証の追加設定', icon: 'settings' },
        { title: '選べる方法（4つ）', detail: '電話への連絡、電話へのテキスト メッセージ\nモバイル アプリによる通知\nモバイル アプリまたはハードウェア トークンの確認コード', icon: 'smartphone' },
        { title: '対象の指定', detail: 'テナント全体。グループでは分けられない', icon: 'users' }] },
      { title: '旧SSPRポリシー', sub: 'セルフサービス パスワード リセットの設定', flow: [
        { title: '場所', detail: 'パスワード リセット ＞ 認証方法', icon: 'settings' },
        { title: '選べる方法（6つ）', detail: 'モバイル アプリの通知、モバイル アプリ コード\n電子メール、携帯電話、会社電話、秘密の質問', icon: 'key-round' },
        { title: '対象の指定', detail: 'SSPRを有効にしたユーザー全体', icon: 'users' }] }
    ], shared: { ok: false, label: '2025年9月30日以降', title: 'どちらのポリシーでも、認証方法を管理できない', detail: '方法の管理は認証方法ポリシーに一本化された。ユーザーごとのMFAの「強制」そのものは廃止されていない', height: 110 } }] },

  // 図36-6
  { id: ID(6), title: '統合登録の2つのモード', message: '同じ登録の仕組みを、サインインの途中で使うか、自分で開いて使うかの違い',
    blocks: [{ type: 'compare', panels: [
      { title: '割り込みモード', sub: 'サインインの途中でウィザードが出る', flow: [
        { title: 'きっかけ', detail: 'MFAやSSPRの登録が必要と判定された', icon: 'log-in' },
        { title: '表示される方法', detail: '必要な数だけ。安全な方法から順に提示', icon: 'list-checks' },
        { title: '登録できないもの', detail: '一部のパスワードレスの方法\n予備の電話', icon: 'ban' }],
        result: { title: '登録を終えるとサインインが続く', detail: 'SSPRのためだけの登録は、スキップし続けられる' } },
      { title: '管理モード', sub: 'ユーザーが自分で開く', flow: [
        { title: 'きっかけ', detail: 'aka.ms/mysecurityinfo を開く\n（マイ アカウントの「セキュリティ情報」）', icon: 'app-window' },
        { title: 'できること', detail: '追加、削除、変更、既定の方法の選択', icon: 'settings' },
        { title: '条件', detail: '登録済みのユーザーは、先にMFAが要る', icon: 'lock' }],
        result: { title: '許可されたすべての方法を扱える', detail: 'パスキーなどは、ここから登録する' } }
    ] }],
    footer: 'どちらのモードでも、表示されるのは認証方法ポリシー（と尊重される旧ポリシー）で許可された方法だけ' },

  // 図36-7
  { id: ID(7), title: '割り込みモードで登録が行われる流れ', message: '登録画面は、ポリシーで許可された方法だけを見せる',
    blocks: [{ type: 'lanes', lanes: [{ id: 'u', title: 'ユーザー', icon: 'user' }, { id: 'r', title: '登録画面（統合登録）', icon: 'app-window' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }],
      steps: [
        { id: 'u0', lane: 'u', row: 0, title: 'サインインする', detail: 'パスワードを入力' },
        { id: 'e0', lane: 'e', row: 0, title: '登録が必要と判定', detail: 'MFAが必要だが\n使える方法がない' },
        { id: 'r1', lane: 'r', row: 1, title: 'ウィザードを表示', detail: '「詳細情報が必要」' },
        { id: 'e1', lane: 'e', row: 1, title: '許可された方法を渡す', detail: 'このユーザーが対象の\n方法だけ' },
        { id: 'u2', lane: 'u', row: 2, title: '方法を登録する', detail: 'Authenticator など' },
        { id: 'r2', lane: 'r', row: 2, title: '登録を受け付ける', detail: '必要な数に達するまで' },
        { id: 'r3', lane: 'r', row: 3, title: '登録を完了する', detail: '' },
        { id: 'e3', lane: 'e', row: 3, title: 'ユーザーに保存する', detail: '監査ログに記録\nサインインが続く', tone: 'ok' }
      ],
      links: [
        { from: 'u0', to: 'e0', label: 'サインイン', n: '1' }, { from: 'e0', to: 'e1' },
        { from: 'e1', to: 'r1', label: '方法の一覧', n: '2' }, { from: 'r1', to: 'r2' },
        { from: 'u2', to: 'r2', label: '登録', n: '3' }, { from: 'r2', to: 'r3' },
        { from: 'r3', to: 'e3', label: '保存', n: '4' }
      ] }],
    footer: '登録画面に方法が出ないときは、ユーザーがその方法の対象に入っているかを先に確かめる' },

  // 図36-8
  { id: ID(8), title: '登録を始めさせる仕組み', message: 'ユーザーが登録画面に誘導される理由は5つある',
    blocks: [{ type: 'grid', groups: [{ title: 'サインインの途中で登録を求めるもの', cols: 3, rowHeight: 112, items: [
      { name: 'MFAを要求するポリシー', detail: '条件付きアクセス、既定値群など\n使える方法がなければ登録へ', icon: 'list-checks' },
      { name: 'ユーザーごとのMFA', detail: '「有効」にされたユーザーが\n次のサインインで登録', icon: 'user' },
      { name: 'MFA登録ポリシー', detail: 'ID Protection\n登録だけを先に済ませさせる', icon: 'triangle-alert' },
      { name: 'SSPRの登録の強制', detail: '「サインイン時に登録を要求」\nスキップし続けられる', icon: 'key-round' },
      { name: 'SSPRの再確認', detail: '指定した日数ごとに\n登録内容を確認させる', icon: 'refresh-cw' },
      { name: '登録キャンペーン', detail: 'MFAを終えたあとに\nより強い方法の登録を促す', icon: 'megaphone' }
    ] }] }],
    footer: 'キャンペーンは登録が「必要」だからではなく、より強い方法へ移すために出る。回数の上限までは先送りできる' },

  // 図36-9
  { id: ID(9), title: '3つのポリシーはどう合わさるか', message: '移行が完了するまでは、どれか1つで有効なら使える。止めるには、すべてで無効にする',
    blocks: [{ type: 'verdicts', head: ['設定の状態', 'ユーザーはその方法を'], rows: [
      { cause: '認証方法ポリシーで有効', detail: '旧ポリシーの状態は問わない', icon: 'list-checks', ok: true, verdict: '登録・使用できる', vdetail: '対象に含まれるユーザーだけ' },
      { cause: '認証方法ポリシーで無効、旧ポリシーで有効', detail: '移行の状態が「移行前」「移行中」', icon: 'history', ok: true, verdict: '登録・使用できる', vdetail: '「無効にしたのに使える」の原因になる' },
      { cause: '3つのポリシーすべてで無効', detail: '移行の状態は問わない', icon: 'ban', ok: false, verdict: '使えない', vdetail: '登録が残っていても、サインインには使えない' },
      { cause: '認証方法ポリシーで無効、旧ポリシーで有効', detail: '移行の状態が「移行完了」', icon: 'shield-check', ok: false, verdict: '使えない', vdetail: '旧ポリシーは無視される' }
    ] }],
    footer: '3つのポリシーの設定は同期されない。同じ方法でも、ポリシーごとに別々に有効・無効を持つ', footerStrong: true },

  // 図36-10
  { id: ID(10), title: '移行の3つの状態', message: '旧ポリシーをどこまで尊重するかを、テナント全体で切り替える',
    blocks: [{ type: 'matrix', labelWidth: 200, rowHeight: 84, columns: [{ title: '移行前' }, { title: '移行中' }, { title: '移行完了' }],
      rows: [
        { title: '認証方法ポリシー', cells: ['認証（サインイン）にだけ使う', '認証とSSPRの両方に使う', '認証とSSPRの両方に使う'] },
        { title: '旧MFA・旧SSPR\nポリシー', cells: ['尊重される', '尊重される', { title: '無視される', detail: '', tone: 'ok' }] },
        { title: '位置づけ', cells: ['切り替え前の状態', { title: '設定を写している間', detail: '動作を確かめながら進める' }, { title: '管理場所が1つになる', detail: '「移行中」に戻すこともできる' }] }
      ] }],
    footer: '「移行完了」にする前に、旧ポリシーだけで有効な方法がないかを確かめる。残っていると、その方法が一斉に使えなくなる', footerStrong: true },

  // 図36-11
  { id: ID(11), title: '旧ポリシーの設定と、認証方法ポリシーの方法の対応', message: '名前が違うので、対応を知らないと写し漏れる',
    blocks: [{ type: 'matrix', labelWidth: 400, rowHeight: 60, columns: [{ title: '認証方法ポリシーでの方法', icon: 'list-checks' }],
      rows: [
        { title: '旧MFA：電話への連絡', cells: ['音声通話'] },
        { title: '旧MFA：電話へのテキスト メッセージ', cells: ['SMS'] },
        { title: '旧MFA：モバイル アプリによる通知', cells: ['Microsoft Authenticator'] },
        { title: '旧MFA：モバイル アプリまたは\nハードウェア トークンの確認コード', cells: ['Microsoft Authenticator、ソフトウェア OATH トークン\nハードウェア OATH トークン'] },
        { title: '旧SSPR：モバイル アプリの通知', cells: ['Microsoft Authenticator'] },
        { title: '旧SSPR：モバイル アプリ コード', cells: ['Microsoft Authenticator、ソフトウェア OATH トークン'] },
        { title: '旧SSPR：電子メール', cells: ['メール OTP'] },
        { title: '旧SSPR：携帯電話', cells: ['音声通話 と SMS（2つに分かれる）'] },
        { title: '旧SSPR：会社電話', cells: ['音声通話（構成タブで会社電話を許可する）'] },
        { title: '旧SSPR：秘密の質問', cells: [{ title: '対応する方法がまだない', detail: '使い続ける場合は、旧SSPRポリシーに残す', tone: 'warn' }] }
      ] }] },

  // 図36-12
  { id: ID(12), title: '登録の操作の前に求められる認証', message: 'すでに方法を持つユーザーは守られる。弱いのは「最初の1つ」を登録するとき',
    blocks: [{ type: 'compare', panels: [
      { title: 'MFAの方法を登録済みのユーザー', flow: [
        { title: 'セキュリティ情報を開く', detail: '追加・削除・変更をしようとする', icon: 'app-window' },
        { title: '先にMFAを求められる', detail: '登録済みの方法で強く認証する', icon: 'shield-check' },
        { title: '直近の認証かを確かめられる', detail: '最後のMFAから10分を超えると、もう一度\n（2026年1月26日から）', icon: 'timer' }],
        result: { ok: true, title: 'パスワードを知られただけでは、方法を足されない', detail: '' } },
      { title: 'MFAの方法をまだ持たないユーザー', flow: [
        { title: '初めて登録画面に来る', detail: '満たせるMFAの方法がない', icon: 'log-in' },
        { title: 'パスワードだけで登録に進める', detail: '追加の条件を置いていない場合', icon: 'lock', tone: 'ng' },
        { title: '最初の方法を登録する', detail: '登録した人のものになる', icon: 'smartphone' }],
        result: { ok: false, title: 'パスワードを知る第三者が、先に登録できてしまう', detail: '条件付きアクセスと一時アクセス パスで守る' } }
    ] }],
    footer: '対策は、ユーザー操作「セキュリティ情報の登録」を対象にした条件付きアクセス。一時アクセス パスはMFAの要件を満たす' },

  // 図36-13
  { id: ID(13), title: '登録キャンペーンの状態による違い', message: '「Microsoft 管理」は、Microsoft が決めた既定値で動く',
    blocks: [{ type: 'matrix', labelWidth: 180, rowHeight: 84, columns: [{ title: '有効', icon: 'toggle-right' }, { title: 'Microsoft 管理\n（Authenticator）', icon: 'smartphone' }, { title: 'Microsoft 管理\n（パスキー）', icon: 'key-round' }],
      rows: [
        { title: '促す方法', cells: ['管理者が選ぶ\nAuthenticator かパスキーのどちらか', 'Microsoft Authenticator', 'パスキー（FIDO2）'] },
        { title: '先送りできる日数', cells: ['0〜14日で指定', '1日', '1日'] },
        { title: '先送りの回数', cells: ['制限するかを選ぶ\n制限すると3回まで。その後は必須', { title: '制限あり', detail: '3回のあとは登録が必須', tone: 'warn' }, '制限なし'] },
        { title: '促される人', cells: ['管理者が含めた\nユーザー・グループ', 'SMSや音声通話でMFAを行い\nプッシュ通知を未設定の人', '何らかのMFAの方法を持ち\nパスキーを使える状態の人'] }
      ] }],
    footer: '促されるのは、対話的なサインインでMFAを終えた直後。一度に促せる方法は1つだけ' },

  // 図36-14
  { id: ID(14), title: 'システム優先のMFAが方法を選ぶ順', message: '登録済みの方法のうち、順位が最も高いものが最初に提示される',
    blocks: [{ type: 'grid', groups: [{ title: '順位の高い方法から（2026年12月時点）', cols: 3, rowHeight: 88, items: [
      { name: '1　一時アクセス パス', detail: '', icon: 'clock' },
      { name: '2　パスキー（FIDO2）', detail: '', icon: 'key-round' },
      { name: '3　外部MFA', detail: '', icon: 'globe' },
      { name: '4　証明書ベースの認証', detail: '2026年3月18日に順位を変更', icon: 'file-text' },
      { name: '5　Authenticator の通知', detail: '', icon: 'smartphone' },
      { name: '6　時間ベースのワンタイム パスワード', detail: '', icon: 'timer' },
      { name: '7　電話（SMS・音声通話）', detail: '2027年2月から提供終了', icon: 'phone' },
      { name: '8　QR コード', detail: '第1要素のみ', icon: 'qr-code' },
      { name: '9　パスワード', detail: '第1要素のみ', icon: 'lock' }
    ] }] }],
    footer: 'ユーザーは「別の方法」を選べる。状態が「Microsoft 管理」なら第1要素と第2要素、「有効」なら第2要素だけに効く' },

  // 図36-15
  { id: ID(15), title: 'Microsoft 提供のSMS・音声通話の提供終了', message: '2026年9月から段階的に進んでいる。対象のユーザーによって期日が違う',
    blocks: [{ type: 'matrix', labelWidth: 200, rowHeight: 84, columns: [{ title: '起きること', icon: 'history' }, { title: '対象', icon: 'users' }],
      rows: [
        { title: '2026年9月1日', cells: ['パスキーが自動で有効になり\nMFAのあとに登録を促される', 'SMS・音声通話が有効なユーザー'] },
        { title: '2027年2月1日', cells: [{ title: 'SMS・音声通話の提供終了が始まる', detail: 'これしか方法がない人は、サインイン時に\nパスキーの登録が必須になる', tone: 'ng' }, 'グローバル管理者と外部ユーザーを\n除くすべてのユーザー\n（内部ゲストは含まれる）'] },
        { title: '2027年7月1日', cells: [{ title: '残りの対象でも提供終了が始まる', detail: '', tone: 'ng' }, 'グローバル管理者（ロールが有効な間）\n外部ユーザー'] }
      ] }],
    footer: 'SMS・音声通話を使い続けるには、電話のプロバイダーを別に構成する。一時的な除外は2027年2月1日より前の変更にだけ効く', footerStrong: true },

  // 図36-16
  { id: ID(16), title: '「登録済み」と「使える」は別の項目', message: '登録状況のレポートでは、2つの項目を区別して読む',
    blocks: [{ type: 'matrix', labelWidth: 330, rowHeight: 84, columns: [{ title: 'isMfaRegistered' }, { title: 'isMfaCapable' }],
      rows: [
        { title: '意味', cells: ['MFAに使える強さの方法を\n登録している', '登録していて、かつ\nその方法がポリシーで許可されている'] },
        { title: '認証アプリのコードだけを登録した人\nその方法は許可されている', cells: [OK('true'), OK('true')] },
        { title: '認証アプリのコードだけを登録した人\nその方法をポリシーで無効にした', cells: [OK('true'), { title: 'false', detail: '次にMFAを求められると登録へ', tone: 'ng' }] },
        { title: '何も登録していない人', cells: [{ title: 'false', detail: '', tone: 'ng' }, { title: 'false', detail: '', tone: 'ng' }] }
      ] }],
    footer: '方法を無効にする前に、その方法しか持たないユーザーを isMfaCapable の変化で見積もれる' },

  // 図36-17
  { id: ID(17), title: '認証方法の管理と登録に関する主な変更', message: '日付の入った仕様は変わっていく。いつ時点の動作かを確かめる',
    blocks: [{ type: 'matrix', labelWidth: 220, columns: [{ title: '変更', icon: 'history' }],
      rows: [
        { title: '2023年3月', cells: ['旧MFAポリシーと旧SSPRポリシーでの、認証方法の管理の廃止を発表'] },
        { title: '2025年9月30日', cells: ['旧ポリシーで認証方法を管理できなくなる'] },
        { title: '2026年1月26日', cells: ['セキュリティ情報の変更に、10分以内のMFAを求めるようになる'] },
        { title: '2026年3月18日', cells: ['システム優先のMFAで、証明書ベースの認証の順位を変更'] },
        { title: '2026年7月6日', cells: ['「セキュリティ情報の登録」の条件付きアクセスが、Windows Hello for Business と\nmacOS のプラットフォーム SSO の登録にも適用される'] },
        { title: '2026年9月1日', cells: ['SMS・音声通話が有効なユーザーに、パスキーを自動で有効化。登録キャンペーンが Microsoft 管理に変わる'] },
        { title: '2027年2月1日', cells: ['Microsoft 提供のSMS・音声通話の提供終了が始まる（グローバル管理者と外部ユーザーを除く）'] },
        { title: '2027年7月1日', cells: ['グローバル管理者と外部ユーザーでも、提供終了が始まる'] }
      ] }] },

  // 図36-18
  { id: ID(18), title: '症状から設定をたどる', message: '問い合わせの症状ごとに、最初に確認する場所が決まっている',
    blocks: [{ type: 'matrix', labelWidth: 380, columns: [{ title: '最初に確認すること', icon: 'search' }, { title: '関係する仕組み', icon: 'settings' }],
      rows: [
        { title: '無効にした方法を\nユーザーがまだ使える', cells: ['旧MFA・旧SSPRポリシーで有効のままでないか\n移行の状態は何か', '3つのポリシーの合成'] },
        { title: '登録画面に\n使わせたい方法が出ない', cells: ['ユーザーがその方法の対象グループにいるか\n除外グループに入っていないか', '認証方法ポリシーの対象'] },
        { title: '登録済みなのに\nもう一度登録を求められる', cells: ['登録済みの方法が、ポリシーで\n無効になっていないか', 'isMfaCapable'] },
        { title: 'MFAのあとに毎回\n「アカウントの保護」の画面が出る', cells: ['登録キャンペーンの状態と対象', '登録キャンペーン'] },
        { title: '自分で選んだ既定の方法と\n違う方法が出る', cells: ['システム優先のMFAの状態', 'システム優先のMFA'] },
        { title: '設定を変えたのに\n登録画面が変わらない', cells: ['変更から1〜2時間たっているか', 'ポリシーの反映'] }
      ] }] }
];
