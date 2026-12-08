// 第39章 パスキーとFIDO2 の図（svgfig の型による定義）。
// 作図の道具 tools/svgfig は murasamelabo/how-ad-works のもの（MIT ライセンス）。
const ID = n => `39-passkeys-fido2-${String(n).padStart(2, '0')}`;
const OK = (t, d = '') => ({ title: t, detail: d, tone: 'ok' });
const NG = (t, d = '') => ({ title: t, detail: d, tone: 'ng' });
const WARN = (t, d = '') => ({ title: t, detail: d, tone: 'warn' });

export const figures = [
  // 図39-1
  { id: ID(1), title: '「共有する秘密」と「鍵のペア」', message: 'パスキーでは、盗まれて困るものがサーバーにも通信にも現れない',
    blocks: [{ type: 'compare', panels: [
      { title: 'パスワード、確認コード、SMS', sub: '同じ秘密を、両側が知っている', flow: [
        { title: 'ユーザーが秘密を入力する', detail: 'パスワードやコードを画面に打つ', icon: 'lock' },
        { title: '秘密が通信に乗る', detail: '入力した先が偽物でも、そのまま渡る', icon: 'globe' },
        { title: 'サーバーが照合する', detail: 'サーバーにも秘密か、その派生物がある', icon: 'server' }],
        result: { ok: false, title: '入力した相手に、使える情報が渡る', detail: '偽の画面、通信の中継、サーバーからの漏えい' } },
      { title: 'パスキー（FIDO2）', sub: '秘密鍵は手元、公開鍵はサーバー', flow: [
        { title: 'サーバーがチャレンジを送る', detail: '毎回違う、使い捨ての値', icon: 'server' },
        { title: '認証器が秘密鍵で署名する', detail: '生体認証か PIN で鍵を使えるようにする', icon: 'key-round' },
        { title: 'サーバーが公開鍵で確かめる', detail: '秘密鍵は一度も外に出ない', icon: 'shield-check' }],
        result: { ok: true, title: '相手に渡るのは、その回だけの署名', detail: '盗んでも次のサインインには使えない' } }
    ] }],
    footer: '署名は「どのサイトに対するものか」を含む。別のサイトが受け取っても、本物のサイトでは通らない' },

  // 図39-2
  { id: ID(2), title: 'パスキーの種類の地図', message: '秘密鍵がどこにあり、そこから出られるかどうかで分かれる',
    blocks: [{ type: 'bands', rows: [
      { title: 'デバイス バインド', note: '秘密鍵は1つの機器から出ない', items: [
        { name: 'FIDO2 セキュリティ キー', detail: 'USB や NFC の専用の機器\n持ち運べる', icon: 'key-round' },
        { name: 'Authenticator のパスキー', detail: 'スマートフォンの中\n（第37章）', icon: 'smartphone' },
        { name: 'Windows のパスキー', detail: 'Windows Hello の領域の中\nデバイスの参加・登録は不要', icon: 'monitor' }] },
      { title: '同期', note: '暗号化して、提供者のクラウドへ', items: [
        { name: 'iCloud キーチェーン', detail: 'Apple の端末の間で同期', icon: 'cloud' },
        { name: 'Google パスワード マネージャー', detail: 'Android と Chrome の間で同期', icon: 'cloud' },
        { name: '他社のパスキー プロバイダー', detail: 'パスワード管理アプリなど', icon: 'app-window' }] },
      { title: '近い仕組み', note: 'パスキーの方法とは別に管理する', items: [
        { name: 'Windows Hello for Business', detail: 'Windows へのサインインと SSO\n（第40章）', icon: 'scan-face' },
        { name: 'macOS のプラットフォーム資格情報', detail: 'プラットフォーム SSO', icon: 'monitor' }] }
    ] }],
    footer: 'どの種類も、フィッシングに強いMFAとして扱われる。違うのは、出どころを確かめられるかと、失くしたときの戻し方' },

  // 図39-3
  { id: ID(3), title: 'パスキーを登録する流れ', message: '認証器が鍵のペアを作り、公開鍵だけを Entra ID に渡す',
    blocks: [{ type: 'lanes', lanes: [{ id: 'a', title: '認証器', icon: 'key-round' }, { id: 'b', title: 'ブラウザー・OS', icon: 'monitor' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'server' }],
      steps: [
        { id: 'b0', lane: 'b', row: 0, title: 'パスキーの追加を選ぶ', detail: 'セキュリティ情報で\n直前にMFAを済ませている' },
        { id: 'e0', lane: 'e', row: 0, title: '登録の条件を送る', detail: 'チャレンジ、自分の ID（RP ID）\nユーザーの情報' },
        { id: 'a1', lane: 'a', row: 1, title: '鍵のペアを作る', detail: '生体認証か PIN で本人を確かめる\nRP ID と結び付けて保存' },
        { id: 'b1', lane: 'b', row: 1, title: '認証器に依頼する', detail: 'いま開いているサイトを添える' },
        { id: 'a2', lane: 'a', row: 2, title: '公開鍵を返す', detail: 'AAGUID と、構成証明（あれば）' },
        { id: 'b2', lane: 'b', row: 2, title: '結果を送る', detail: '' },
        { id: 'e2', lane: 'e', row: 2, title: 'プロファイルと照合して保存', detail: '種類、構成証明\nAAGUID を確かめる', tone: 'ok' }
      ],
      links: [
        { from: 'e0', to: 'b0', label: '条件', n: '1' }, { from: 'b0', to: 'b1' },
        { from: 'b1', to: 'a1', label: '作成の依頼', n: '2' }, { from: 'a1', to: 'a2' },
        { from: 'a2', to: 'b2', label: '公開鍵', n: '3' }, { from: 'b2', to: 'e2', label: '登録', n: '4' }
      ] }],
    footer: 'Entra ID に保存されるのは公開鍵と、認証器の種類を示す情報。秘密鍵は保存されない' },

  // 図39-4
  { id: ID(4), title: 'パスキーでサインインする流れ', message: 'パスワードもコードも入力しない。認証器がチャレンジに署名する',
    blocks: [{ type: 'lanes', lanes: [{ id: 'a', title: '認証器', icon: 'key-round' }, { id: 'b', title: 'ブラウザー・OS', icon: 'monitor' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'server' }],
      steps: [
        { id: 'b0', lane: 'b', row: 0, title: 'サインインを始める', detail: 'パスキーを選ぶ' },
        { id: 'e0', lane: 'e', row: 0, title: 'チャレンジを送る', detail: '使い捨ての値' },
        { id: 'a1', lane: 'a', row: 1, title: '鍵を探す', detail: 'RP ID が一致する鍵だけが候補' },
        { id: 'b1', lane: 'b', row: 1, title: '認証器に依頼する', detail: 'いま開いているサイトを添える' },
        { id: 'a2', lane: 'a', row: 2, title: '署名して返す', detail: '生体認証か PIN のあと\n秘密鍵でチャレンジに署名' },
        { id: 'b2', lane: 'b', row: 2, title: '署名を送る', detail: '' },
        { id: 'e2', lane: 'e', row: 2, title: '公開鍵で確かめる', detail: 'トークンを発行する', tone: 'ok' }
      ],
      links: [
        { from: 'e0', to: 'b0', label: 'チャレンジ', n: '1' }, { from: 'b0', to: 'b1' },
        { from: 'b1', to: 'a1', label: '署名の依頼', n: '2' }, { from: 'a1', to: 'a2' },
        { from: 'a2', to: 'b2', label: '署名', n: '3' }, { from: 'b2', to: 'e2', label: '応答', n: '4' }
      ] }],
    footer: '1回の操作で、持っていること（認証器）と、本人であること（生体認証か PIN）の両方を示す。だからMFAとして扱われる' },

  // 図39-5
  { id: ID(5), title: 'なぜ偽のサイトでは使えないのか', message: '「どのサイトか」を確かめるのは、ユーザーではなくブラウザーと認証器',
    blocks: [{ type: 'compare', panels: [
      { title: '本物のサインイン画面', sub: 'login.microsoft.com', flow: [
        { title: 'ブラウザーがサイトを認証器に伝える', detail: 'ユーザーが読み取る必要はない', icon: 'monitor' },
        { title: '認証器が、登録時の RP ID と照らす', detail: '一致する鍵が見つかる', icon: 'key-round' },
        { title: '署名を返す', detail: '', icon: 'shield-check' }],
        result: { ok: true, title: 'サインインできる', detail: '' } },
      { title: '偽のサインイン画面', sub: '見た目は同じ、ドメインが違う', flow: [
        { title: 'ブラウザーがサイトを認証器に伝える', detail: '偽のドメインがそのまま伝わる', icon: 'monitor' },
        { title: '認証器が、登録時の RP ID と照らす', detail: '一致する鍵がない', icon: 'key-round', tone: 'ng' },
        { title: '署名は作られない', detail: 'ユーザーが操作しても何も渡らない', icon: 'ban' }],
        result: { ok: false, title: '攻撃者は何も得られない', detail: 'だまされたユーザーでも、渡すものがない' } }
    ] }],
    footer: 'パスワードやコードは「ユーザーが気づくこと」に頼る。パスキーは、気づかなくても成り立つ', footerStrong: true },

  // 図39-6
  { id: ID(6), title: 'パスキーの種類ごとの違い', message: 'どれもフィッシングに強い。違いは、出どころの確かさと、運用の手間',
    blocks: [{ type: 'matrix', labelWidth: 190, rowHeight: 84, columns: [
      { title: 'セキュリティ キー', icon: 'key-round' }, { title: 'Authenticator', icon: 'smartphone' }, { title: 'Windows の\nパスキー', icon: 'monitor' }, { title: '同期パスキー', icon: 'cloud' }],
      rows: [
        { title: '秘密鍵の場所', cells: ['専用の機器', 'スマートフォンの\n保護された領域', 'Windows Hello の\n領域', '提供者のクラウドに\n暗号化して同期'] },
        { title: '構成証明', cells: [OK('対応', '機種まで確かめられる'), OK('対応', 'アプリの正当性を確認'), WARN('強制できない', 'プロファイルで無効にする'), NG('非対応', '')] },
        { title: '失くしたとき', cells: ['再発行と再登録\n予備の用意が要る', '新しい端末で\n登録し直す', '端末ごとに\n登録し直す', OK('別の端末で使える', '提供者のアカウントが残る限り')] },
        { title: '費用と手間', cells: ['機器の購入と配布', 'アプリの配布\n端末は各自のもの', '追加の費用なし', OK('最も小さい', '')] },
        { title: '向いている利用者', cells: ['管理者、規制の厳しい業務\n共有端末', '管理者、一般の利用者', '参加・登録していない PC\n複数アカウントの利用者', '一般の利用者'] }
      ] }],
    footer: 'Microsoft の推奨：管理者や高い権限の利用者にはデバイス バインド、それ以外の大多数には同期パスキー' },

  // 図39-7
  { id: ID(7), title: 'パスキー プロファイルの中身', message: 'グループごとに、登録を許すパスキーの条件を変えられる',
    blocks: [{ type: 'grid', groups: [
      { title: 'プロファイルごとに決めること', cols: 3, rowHeight: 120, items: [
        { name: 'パスキーの種類', detail: 'デバイス バインド、同期\nどちらか、または両方', icon: 'key-round' },
        { name: '構成証明の強制', detail: '登録のときに\n出どころを確かめるか', icon: 'shield-check' },
        { name: 'キーの制限（AAGUID）', detail: '特定の機種・提供者を\n許可、またはブロックする', icon: 'list-checks' }] },
      { title: 'ポリシー全体で決めること', cols: 3, rowHeight: 120, items: [
        { name: 'セルフサービスでの設定', detail: 'ユーザーがセキュリティ情報から\n登録できるか', icon: 'user' },
        { name: '対象と、割り当てるプロファイル', detail: 'グループごとに\n複数のプロファイルを割り当てられる', icon: 'users' },
        { name: '除外するグループ', detail: 'パスキーの登録もサインインも\nできなくなる', icon: 'ban' }] }
    ] }],
    footer: 'プロファイルは、既定のものを含めて3つまで。有効にすると、元の設定には戻せない' },

  // 図39-8
  { id: ID(8), title: '複数のプロファイルは、どう評価されるか', message: '1つでも完全に満たせば許可。厳しいプロファイルを足しても、制限は強まらない',
    blocks: [{ type: 'verdicts', head: ['ユーザーの状態', 'パスキーの登録とサインイン'], rows: [
      { cause: '割り当てられたプロファイルの1つを、完全に満たす', detail: '種類、構成証明、AAGUID のすべて', icon: 'list-checks', ok: true, verdict: '許可', vdetail: 'どのプロファイルで満たしたかは問わない' },
      { cause: 'プロファイル A の種類と、B の AAGUID を満たす', detail: '1つのプロファイルの条件はそろっていない', icon: 'triangle-alert', ok: false, verdict: '拒否', vdetail: '条件の組み合わせでは満たせない' },
      { cause: '緩いプロファイルと、厳しいプロファイルの両方が割り当て', detail: '例：全員に「すべて許可」、管理者に「構成証明あり」', icon: 'users', ok: true, verdict: '緩いほうで許可される', vdetail: '管理者も、同期パスキーを登録できてしまう' },
      { cause: '除外グループに入っている', detail: '含めるグループにも入っている', icon: 'ban', ok: false, verdict: '拒否', vdetail: '除外が優先される' }
    ] }],
    footer: '管理者だけを厳しくしたいなら、緩いプロファイルの対象から管理者を外す。足すだけでは厳しくならない', footerStrong: true },

  // 図39-9
  { id: ID(9), title: '構成証明を強制する場合と、しない場合', message: '構成証明は、登録のときにだけ確かめられる',
    blocks: [{ type: 'matrix', labelWidth: 230, rowHeight: 84, columns: [{ title: '強制する', icon: 'shield-check' }, { title: '強制しない', icon: 'toggle-right' }],
      rows: [
        { title: '確かめられること', cells: [OK('認証器の製造元と機種', 'FIDO Alliance のメタデータと照合'), NG('何も保証できない', '同期かデバイス バインドかも分からない')] },
        { title: '同期パスキー', cells: [NG('登録できない', '構成証明に対応していない'), OK('登録できる')] },
        { title: 'Windows のパスキー', cells: [NG('登録できない'), OK('登録できる')] },
        { title: 'AAGUID による制限', cells: ['偽れないので、制御として使える', WARN('目安にとどまる', '自己申告の値を信じることになる')] },
        { title: 'あとから設定を変えたとき', cells: ['強制の前に登録したパスキーは\nそのまま使える', '—'] }
      ] }],
    footer: 'AAGUID の制限は、登録とサインインの両方に効く。許可していた AAGUID を外すと、登録済みのパスキーも使えなくなる' },

  // 図39-10
  { id: ID(10), title: 'Windows のパスキーと、Windows Hello for Business', message: 'どちらも Windows Hello を使うが、目的と管理の場所が違う',
    blocks: [{ type: 'matrix', labelWidth: 220, rowHeight: 76, columns: [{ title: 'Microsoft Entra の\nWindows のパスキー', icon: 'key-round' }, { title: 'Windows Hello for Business', icon: 'scan-face' }],
      rows: [
        { title: '登録', cells: ['ユーザーが自分で登録する\nデバイスの参加・登録は不要', '参加・登録したデバイスで\n自動的に用意される'] },
        { title: 'Windows へのサインイン', cells: [NG('できない'), OK('できる', 'そのあとの SSO も')] },
        { title: 'アカウントとの関係', cells: ['1台に、複数のアカウントの\nパスキーを置ける', 'デバイスを登録した\nアカウントに結び付く'] },
        { title: '管理する場所', cells: ['認証方法ポリシー\n（パスキー プロファイル）', 'Intune、グループ ポリシー'] }
      ] }],
    footer: '同じアカウントに Windows Hello for Business の資格情報があると、Windows のパスキーの登録は失敗する' },

  // 図39-11
  { id: ID(11), title: 'パスキーが使えない場面', message: '登録していても、その環境が対応していなければ使えない',
    blocks: [{ type: 'grid', groups: [{ title: '導入の前に確かめる組み合わせ', cols: 3, rowHeight: 130, items: [
      { name: '古い仕組みの PowerShell モジュール', detail: 'Internet Explorer の部品を使うものは\nFIDO2 の画面を出せない', icon: 'terminal' },
      { name: '他社の IdP とのフェデレーション', detail: 'iOS・macOS・Android の Microsoft の\nアプリでは、IdP 側のパスキーを使えない', icon: 'globe' },
      { name: 'Android の Firefox', detail: 'ブラウザーでのサインインに非対応', icon: 'smartphone' },
      { name: 'macOS・iOS のセキュリティ キー', detail: 'NFC や BLE の対応に制約\n新しいキーの登録ができない', icon: 'key-round' },
      { name: 'NPS 拡張機能（VPN など）', detail: 'パスキーに対応しない\n（第38章）', icon: 'server' },
      { name: 'ブローカーのないモバイル アプリ', detail: 'アプリと OS の版によっては\nパスキーでサインインできない', icon: 'app-window' }
    ] }] }],
    footer: '使えない場面のために、Authenticator の通知や確認コードなど、別の方法を残しておく' },

  // 図39-12
  { id: ID(12), title: 'パスキーを「使える」から「必須」にする', message: 'パスキーを有効にしただけでは、ほかの方法でもサインインできる',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: '有効にする', detail: 'パスキー（FIDO2）の方法と\nプロファイルを対象に割り当てる' },
      { title: '登録させる', detail: '登録キャンペーン、案内\n一時アクセス パスでの初回登録' },
      { title: '必須にする', detail: '条件付きアクセスで\nフィッシングに強い認証強度を要求', tone: 'ok' }
    ] }],
    footer: '段階3の前に、全員が登録を終えていることと、パスキーが使えない場面の逃げ道を確かめる', footerStrong: true },

  // 図39-13
  { id: ID(13), title: '症状から原因をたどる', message: '問い合わせの症状ごとに、最初に確認する場所が決まっている',
    blocks: [{ type: 'matrix', labelWidth: 380, columns: [{ title: '最初に確認すること', icon: 'search' }, { title: '関係する仕組み', icon: 'settings' }],
      rows: [
        { title: 'セキュリティ情報に\n「パスキー」が出ない', cells: ['パスキーの方法の対象か、除外されていないか\nセルフサービスでの設定が有効か', '対象、ポリシー全体の設定'] },
        { title: '登録の途中で失敗する', cells: ['そのパスキーが、割り当てられた\nプロファイルの1つを完全に満たすか', 'プロファイルの評価'] },
        { title: '同期パスキーだけ登録できない', cells: ['プロファイルで構成証明を強制していないか\n種類に「同期」が入っているか', '構成証明、種類'] },
        { title: '管理者が同期パスキーを\n登録できてしまう', cells: ['緩いプロファイルの対象に\n管理者が含まれていないか', '複数プロファイルの評価'] },
        { title: '登録済みのパスキーが\n急に使えなくなった', cells: ['AAGUID の許可リストや\nプロファイルの種類を変えていないか', 'キーの制限'] },
        { title: '特定のアプリや端末でだけ\nパスキーを選べない', cells: ['そのブラウザー・アプリ・OS の版が\n対応しているか', '互換性'] }
      ] }] }
];
