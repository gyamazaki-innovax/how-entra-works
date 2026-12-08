// 第38章 OATH トークンと電話の図（svgfig の型による定義）。
// 作図の道具 tools/svgfig は murasamelabo/how-ad-works のもの（MIT ライセンス）。
const ID = n => `38-oath-and-phone-${String(n).padStart(2, '0')}`;
const OK = (t, d = '') => ({ title: t, detail: d, tone: 'ok' });
const NG = (t, d = '') => ({ title: t, detail: d, tone: 'ng' });
const WARN = (t, d = '') => ({ title: t, detail: d, tone: 'warn' });

export const figures = [
  // 図38-1
  { id: ID(1), title: 'コードを「計算する」方法と「届けてもらう」方法', message: 'どちらも6桁のコードを入力するが、コードの出どころが違う',
    blocks: [{ type: 'compare', panels: [
      { title: 'OATH トークン（確認コード）', sub: 'コードを手元で計算する', flow: [
        { title: '登録のときに秘密の値を共有する', detail: 'Entra ID とトークンが同じ値を持つ', icon: 'key-round' },
        { title: '時刻と秘密の値からコードを計算する', detail: 'アプリや専用の機器の中で', icon: 'timer' },
        { title: 'ユーザーがコードを入力する', detail: 'Entra ID も同じ計算をして照合する', icon: 'monitor' }],
        result: { ok: true, title: '通信も電話回線も要らない', detail: 'これからも使える' } },
      { title: '電話（SMS・音声通話）', sub: 'コードを回線で届けてもらう', flow: [
        { title: '登録のときに電話番号を伝える', detail: '共有する秘密はない', icon: 'phone' },
        { title: 'Entra ID がコードを作って送る', detail: '通信事業者の回線を通る', icon: 'globe' },
        { title: 'ユーザーがコードを入力する', detail: '音声通話は、電話で # を押す', icon: 'monitor' }],
        result: { ok: false, title: '回線の乗っ取りや転送に弱い', detail: 'Microsoft による提供は2027年2月から終了へ' } }
    ] }],
    footer: 'どちらもフィッシングには強くない。偽の画面にコードを入力すれば、攻撃者に渡る' },

  // 図38-2
  { id: ID(2), title: 'OATH トークンの3つの形', message: '仕組みは同じ。秘密の値をどこに置くかと、ポリシーでの扱いが違う',
    blocks: [{ type: 'matrix', labelWidth: 190, rowHeight: 76, columns: [
      { title: 'Authenticator の\n確認コード', icon: 'smartphone' }, { title: '他社の認証アプリ', icon: 'app-window' }, { title: 'ハードウェア トークン\n（プレビュー）', icon: 'key-round' }],
      rows: [
        { title: '秘密の値の置き場所', cells: ['Authenticator の中', '認証アプリの中', '専用の機器の中\n（製造時に書き込まれる）'] },
        { title: 'ポリシーでの方法', cells: ['Microsoft Authenticator\n（OTP の使用を許可）', 'ソフトウェア OATH トークン', 'ハードウェア OATH トークン'] },
        { title: '登録する人', cells: ['ユーザー', 'ユーザー', '管理者が在庫に登録\nユーザーが有効化'] },
        { title: '向いている場面', cells: ['通知が届かないときの代わり', 'Authenticator を使えない\n端末や利用者', 'スマートフォンを\n持ち込めない現場'] }
      ] }],
    footer: 'パスワード リセットでは、3つを合わせて「1つの方法」と数える。組み合わせて2つ分にはできない', footerStrong: true },

  // 図38-3
  { id: ID(3), title: 'TOTP の仕組み', message: '同じ秘密の値と同じ時刻から、両側が同じコードを計算する',
    blocks: [{ type: 'lanes', lanes: [{ id: 't', title: 'トークン（アプリ・機器）', icon: 'smartphone' }, { id: 'u', title: 'ユーザー', icon: 'user' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }],
      steps: [
        { id: 't0', lane: 't', row: 0, title: '秘密の値を保存する', detail: 'QR コードを読み取る\n（登録のとき1回だけ）' },
        { id: 'e0', lane: 'e', row: 0, title: '秘密の値を作る', detail: 'ユーザーに結び付けて保存' },
        { id: 't1', lane: 't', row: 1, title: 'コードを計算する', detail: '秘密の値 ＋ 現在の時刻\n30秒ごとに変わる' },
        { id: 'u1', lane: 'u', row: 1, title: 'コードを読む', detail: '6桁の数字' },
        { id: 'u2', lane: 'u', row: 2, title: 'コードを入力する', detail: 'サインイン画面に' },
        { id: 'e2', lane: 'e', row: 2, title: '同じ計算をして照合する', detail: '時刻のずれを一定の幅で許す', tone: 'ok' }
      ],
      links: [
        { from: 'e0', to: 't0', label: '秘密の値', n: '1' }, { from: 't0', to: 't1' },
        { from: 't1', to: 'u1', label: '表示', n: '2' }, { from: 'u1', to: 'u2' },
        { from: 'u2', to: 'e2', label: 'コード', n: '3' }
      ] }],
    footer: 'サインインのときに通信するのは、ユーザーが入力したコードだけ。トークンと Entra ID は直接やりとりしない' },

  // 図38-4
  { id: ID(4), title: 'ハードウェア トークンの3つの状態', message: '在庫に入れ、ユーザーに割り当て、コードを入力して有効化する',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: '利用可能（available）', detail: 'テナントの在庫にある\nまだ誰のものでもない' },
      { title: '割り当て済み（assigned）', detail: 'ユーザーに結び付いた\nまだサインインには使えない', tone: 'warn' },
      { title: '有効化済み（activated）', detail: '機器に表示されたコードを\n入力して確かめた', tone: 'ok' }
    ] }],
    footer: 'ユーザーから外すと、トークンは在庫に戻る。1つのトークンを割り当てられるのは1人だけ' },

  // 図38-5
  { id: ID(5), title: 'ハードウェア トークンの2つの管理経路', message: '当初のプレビューと、更新されたプレビューで、操作する場所と必要なロールが違う',
    blocks: [{ type: 'compare', panels: [
      { title: '当初のプレビュー', sub: '管理センターで CSV をアップロードする', flow: [
        { title: 'CSV にユーザーと秘密の値を書く', detail: 'UPN、シリアル番号、秘密鍵\n更新間隔、製造元、モデル', icon: 'file-text' },
        { title: 'グローバル管理者がアップロードする', detail: '多要素認証 ＞ OATH トークン', icon: 'shield-alert' },
        { title: '管理者がコードを入力して有効化する', detail: '機器が手元に要る', icon: 'key-round' }],
        result: { title: 'グローバル管理者が必要', detail: 'SHA-1 のトークンが対象' } },
      { title: '更新されたプレビュー', sub: 'Microsoft Graph で在庫を管理する', flow: [
        { title: '認証ポリシー管理者が在庫に登録する', detail: 'まとめての登録もできる', icon: 'list-checks' },
        { title: '割り当てる（管理者またはユーザー自身）', detail: 'ユーザーはシリアル番号を入力する', icon: 'user' },
        { title: 'ユーザーが自分で有効化できる', detail: 'セキュリティ情報から', icon: 'key-round' }],
        result: { ok: true, title: 'グローバル管理者が要らない', detail: 'SHA-1 と SHA-256 に対応' } }
    ] }],
    footer: 'Graph で追加したトークンは管理センターにも表示されるが、管理できるのは Graph からだけ' },

  // 図38-6
  { id: ID(6), title: '時刻のずれをどこまで許すか', message: 'ハードウェア トークンの時計はずれていく。Entra ID は有効化と認証のたびに補正する',
    blocks: [{ type: 'matrix', labelWidth: 230, rowHeight: 68, columns: [{ title: '有効化のとき', icon: 'key-round' }, { title: '認証のとき', icon: 'log-in' }],
      rows: [
        { title: '30秒ごとに変わるトークン', cells: ['前後 1日', '前後 1分'] },
        { title: '60秒ごとに変わるトークン', cells: ['前後 2日', '前後 2分'] }
      ] }],
    footer: '長く使っていなかったトークンは、認証の許容幅を超えてずれていることがある' },

  // 図38-7
  { id: ID(7), title: '提供終了が届いたとき、ユーザーに起きること', message: '分かれ目は、SMS・音声通話のほかに「いまのサインインで使える方法」を持っているか',
    blocks: [{ type: 'verdicts', head: ['ユーザーの状態', '起きること'], rows: [
      { cause: 'ほかの方法を登録済みで、いま使える', detail: 'Authenticator、確認コードなど', icon: 'smartphone', ok: true, verdict: 'その方法でサインインする', vdetail: 'パスキーの登録は求められない' },
      { cause: 'SMS・音声通話しか登録していない', detail: '', icon: 'phone', ok: false, verdict: 'パスキーを登録するまで進めない', vdetail: 'SMS・音声通話は本人確認にだけ使える' },
      { cause: 'ほかの方法は、別の端末のパスキーだけ', detail: '例：PC の Windows Hello と SMS', icon: 'monitor', ok: false, verdict: 'その端末でパスキーの登録が必須', vdetail: '手元にないパスキーは代わりにならない' },
      { cause: '電話のプロバイダーへ移行済み', detail: '移行を完了したユーザー', icon: 'globe', ok: true, verdict: 'SMS・音声通話を使い続けられる', vdetail: '購入や評価だけでは足りない' }
    ] }],
    footer: '登録を促す画面は閉じても消えない。別の方法の登録を選ぶこともできない', footerStrong: true },

  // 図38-8
  { id: ID(8), title: 'SMS・音声通話しか持たない人のサインイン', message: 'SMS は「本人確認」には使えるが、アプリには進めない',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: 'サインインを始める', detail: 'ユーザー名とパスワード' },
      { title: 'SMS・音声通話で確かめる', detail: '登録のための本人確認\nふだんのサインインではない', tone: 'warn' },
      { title: 'パスキーの登録を求められる', detail: '「テキスト メッセージは\nサポートされなくなりました」', tone: 'ng' },
      { title: 'パスキーを登録する', detail: '対応する端末とブラウザーで\nプロファイルの範囲内で' },
      { title: 'サインインが続く', detail: '以後はパスキーを使う', tone: 'ok' }
    ] }],
    footer: 'この本人確認は、パスワード リセット、NPS、パスキーの登録画面を出せないアプリの例外にはならない' },

  // 図38-9
  { id: ID(9), title: 'サインインとパスワード リセットは、別々に終わる', message: 'パスワード リセットには、テナントごとに50日の猶予がある',
    blocks: [{ type: 'matrix', labelWidth: 250, rowHeight: 92, columns: [{ title: 'サインイン', icon: 'log-in' }, { title: 'パスワード リセット（SSPR）', icon: 'key-round' }],
      rows: [
        { title: '提供終了がテナントに届く前', cells: ['これまでどおり', 'これまでどおり'] },
        { title: '提供終了がテナントに届いた', cells: [NG('SMS・音声通話でのサインインが終わる', 'ほかに方法がない人は、パスキーの登録が必須'), WARN('50日の猶予が始まる', 'SMS・音声通話でのリセットは続く\n登録や更新を促す画面は、電話については出なくなる')] },
        { title: '50日の猶予が終わった', cells: ['終了したまま', NG('SMS・音声通話を、方法として数えなくなる', '残りの方法で必要な数に足りないと、リセットできない')] }
      ] }],
    footer: 'パスキーを登録しても、パスワード リセットに使える方法は増えない。回復の方法は別に確かめる', footerStrong: true },

  // 図38-10
  { id: ID(10), title: '見落としやすい3つの場面', message: 'パスキーを登録しただけでは解決しない',
    blocks: [{ type: 'grid', groups: [{ title: '提供終了の前に、個別に確かめるもの', cols: 3, rowHeight: 150, items: [
      { name: 'NPS 拡張機能（VPN など）', detail: 'SMS・音声通話でMFAを完了できなくなる\nNPS はパスキーに対応せず\n登録を促す画面も出せない\n→ 確認コードなどを登録しておく', icon: 'server' },
      { name: '独自の認証強度', detail: 'SMS・音声通話は許可しているが\nパスキーを含めていない定義\nパスキーを登録しても満たせない\n→ 定義にパスキーを加える', icon: 'shield-check' },
      { name: 'パスキーに対応しない環境', detail: '古いブラウザー、一部のアプリ\nその場では登録も利用もできない\n別の端末で登録しても変わらない\n→ その環境で動く方法を用意する', icon: 'ban' }
    ] }] }],
    footer: '確かめるのは「登録があるか」ではなく「その端末、そのアプリ、そのポリシーで使えるか」' },

  // 図38-11
  { id: ID(11), title: '電話のプロバイダーを使う場合の流れ', message: 'コードを作って確かめるのは Entra ID のまま。届ける部分だけが、自社のサブスクリプションとプロバイダーに移る',
    blocks: [{ type: 'lanes', lanes: [{ id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }, { id: 'f', title: '自社の Azure サブスクリプション', icon: 'cloud' }, { id: 'p', title: '電話のプロバイダー', icon: 'phone' }],
      steps: [
        { id: 'e0', lane: 'e', row: 0, title: 'コードを作る', detail: '認証の要求を始める' },
        { id: 'f0', lane: 'f', row: 0, title: 'Azure Functions が受け取る', detail: '導入時に配置した連携' },
        { id: 'p0', lane: 'p', row: 0, title: 'SMS・音声通話を届ける', detail: 'ユーザーの電話へ' },
        { id: 'e1', lane: 'e', row: 1, title: 'コードを確かめる', detail: 'ユーザーが入力したコードを\n照合して認証を完了する', tone: 'ok' }
      ],
      links: [
        { from: 'e0', to: 'f0', label: '要求', n: '1' }, { from: 'f0', to: 'p0', label: '送信の依頼', n: '2' }, { from: 'e0', to: 'e1' }
      ] }],
    footer: '費用は2種類かかる。プロバイダーの利用料と、Azure Functions などの Azure の費用' },

  // 図38-12
  { id: ID(12), title: 'CYOT と BYOT、責任の分担', message: 'どちらも、連携の運用は利用する組織の責任になる',
    blocks: [{ type: 'matrix', labelWidth: 200, rowHeight: 84, columns: [{ title: 'CYOT', icon: 'list-checks' }, { title: 'BYOT', icon: 'settings' }],
      rows: [
        { title: 'プロバイダー', cells: ['Microsoft が評価した事業者から選ぶ\n（Soprano、Telesign、Infobip）', '任意の事業者\n事業者が連携のパッケージを用意する'] },
        { title: '購入', cells: ['Microsoft Security Store で購入\nAzure の請求にまとまる', '事業者と直接契約する'] },
        { title: '導入', cells: ['管理センターの案内に沿って配置する', '事業者の手順と API で構成する'] },
        { title: '位置づけ', cells: [OK('推奨', '条件に合う事業者がある場合'), '規制や既存の契約などで\nCYOT が使えない場合'] }
      ] }],
    footer: 'Microsoft：認証と連携先への受け渡し　組織：連携の配置と運用、不正利用の対策　事業者：SMS・音声通話の配信' },

  // 図38-13
  { id: ID(13), title: 'OATH トークンと電話に関する主な変更', message: '日付の入った仕様は変わっていく。いつ時点の動作かを確かめる',
    blocks: [{ type: 'matrix', labelWidth: 220, columns: [{ title: '変更', icon: 'history' }],
      rows: [
        { title: '2018年11月14日', cells: ['双方向の SMS（返信して承認する方式）のサポートを終了'] },
        { title: '2026年7月13日', cells: ['Microsoft 提供のSMS・音声通話の提供終了を発表'] },
        { title: '2026年9月1日', cells: ['SMS・音声通話が有効なユーザーに、パスキーを自動で有効化'] },
        { title: '2026年10月30日', cells: ['電話のプロバイダーを選んで構成する画面の提供を開始'] },
        { title: '2027年2月1日', cells: ['提供終了の展開を開始（グローバル管理者と外部ユーザーを除く）。テナントごとに、届いた日から SSPR の50日の猶予'] },
        { title: '2027年7月1日', cells: ['グローバル管理者と外部ユーザーへの展開を開始。SSPR の猶予もここから別に数える'] }
      ] }] },

  // 図38-14
  { id: ID(14), title: '症状から原因をたどる', message: '問い合わせの症状ごとに、最初に確認する場所が決まっている',
    blocks: [{ type: 'matrix', labelWidth: 380, columns: [{ title: '最初に確認すること', icon: 'search' }, { title: '関係する仕組み', icon: 'settings' }],
      rows: [
        { title: 'コードが正しいのに\n通らない', cells: ['端末の時刻が自動設定になっているか\nハードウェアなら、使っていなかった期間', '時刻のずれの補正'] },
        { title: 'ハードウェア トークンを\n追加する項目が出ない', cells: ['ハードウェア OATH トークンの方法の対象か\n旧MFAポリシーの確認コードの設定', '認証方法ポリシー'] },
        { title: 'SMS のあとに\nパスキーの登録を求められて進めない', cells: ['ほかに使える方法を登録しているか\nその端末でパスキーを登録できるか', '提供終了の動作'] },
        { title: 'パスキーを登録したのに\nアクセスできない', cells: ['独自の認証強度が\nパスキーを含んでいるか', '認証強度'] },
        { title: 'サインインはできるが\nパスワードをリセットできない', cells: ['電話を除いた方法で\n必要な数に足りているか', 'SSPR の猶予'] },
        { title: 'VPN でMFAが通らなくなった', cells: ['NPS 経由で使える方法を\n登録しているか', 'NPS 拡張機能'] }
      ] }] }
];
