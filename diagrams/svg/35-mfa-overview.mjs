// 第35章 MFAの全体像の図（svgfig の型による定義）。
// 作図の道具 tools/svgfig は murasamelabo/how-ad-works のもの（MIT ライセンス）。
const ID = n => `35-mfa-overview-${String(n).padStart(2, '0')}`;

export const figures = [
  // 図35-1
  { id: ID(1), title: 'MFAの疑問を3つの問いに分ける', message: '「誰が要求したか」「何で満たしたか」「いつまで有効か」を別々に確かめる',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: '誰が要求したのか（要求元）', detail: 'どの仕組みが「このサインインには\nMFAが必要」と判定したか' },
      { title: '何で満たしたのか（充足）', detail: 'その場で操作したのか\n過去のMFAの記録で済んだのか' },
      { title: 'いつまで有効か（持続）', detail: '一度満たしたMFAが、どの範囲と\n期間で使い回されるか' }
    ] }],
    footer: '「MFAが出ない」には、要求されていない場合と、要求されたが既存の記録で満たされた場合がある', footerStrong: true },

  // 図35-2
  { id: ID(2), title: 'MFAを要求する仕組みの全体図', message: '要求元は1つではない。効く範囲の広いものから狭いものまで、それぞれが独立して判定する',
    blocks: [{ type: 'bands', rows: [
      { title: 'Microsoft が強制', note: 'テナント側で無効にできない', items: [
        { name: 'Azure と管理ポータルの必須化', detail: '対象アプリ側が要求する\n条件付きアクセスの除外は効かない', icon: 'shield-alert' }] },
      { title: 'テナント全体', note: '管理者が有効・無効を決める', items: [
        { name: 'セキュリティ既定値群', detail: 'ライセンス不要\nオンかオフのみ', icon: 'toggle-right' },
        { name: '条件付きアクセス', detail: 'P1 以上\n対象と条件を細かく指定', icon: 'list-checks' },
        { name: 'Microsoft 管理ポリシー', detail: 'Microsoft が作成\n放置すると自動で有効になる', icon: 'settings' }] },
      { title: 'ユーザー・リスク単位', note: '特定のユーザーや状況に効く', items: [
        { name: 'ユーザーごとのMFA', detail: 'レガシ\n「強制」なら毎回MFA', icon: 'user' },
        { name: 'リスクベースのポリシー', detail: 'P2\nサインイン リスクに応じて要求', icon: 'triangle-alert' }] },
      { title: '操作単位', note: '特定の操作のときだけ', items: [
        { name: 'デバイスの登録・参加', detail: 'デバイス設定または\n条件付きアクセス', icon: 'monitor' },
        { name: 'セキュリティ情報の登録', detail: '登録や変更の前に\n強い認証を求める', icon: 'key-round' },
        { name: 'PIM のロール有効化', detail: 'ロールの設定で\n有効化のときに要求', icon: 'user-plus' }] },
      { title: 'テナントの外', note: '結果をクレームで受け取る', items: [
        { name: 'フェデレーション先の IdP', detail: 'IdP が行ったMFAを\n受け入れるかを設定', icon: 'globe' },
        { name: '相手テナント（ゲスト）', detail: 'ホーム テナントのMFAを\n信頼するかを設定', icon: 'network' }] }
    ] }] },

  // 図35-3
  { id: ID(3), title: 'セキュリティ既定値群：誰に、いつMFAが出るか', message: '登録は全員に必須。MFAを求めるタイミングは、対象によって違う',
    blocks: [{ type: 'matrix', labelWidth: 170, columns: [
      { title: '特定の管理者ロール', icon: 'shield-check' }, { title: '一般ユーザー', icon: 'user' }, { title: 'Azure 管理サービスの利用者', icon: 'cloud' }],
      rows: [
        { title: 'MFAの登録', cells: ['必須（猶予期間なし）', '必須（猶予期間なし）', '必須（猶予期間なし）'] },
        { title: 'MFAの要求', cells: [
          { title: 'サインインのたび', detail: '16個の管理者ロールが対象' },
          { title: '必要なとき', detail: '場所・デバイス・ロール・操作を\n基に Microsoft が決める' },
          { title: 'アクセスにMFAが必要', detail: 'Azure portal、Entra 管理センター\nAzure PowerShell、Azure CLI' }] },
        { title: '理由の説明', cells: [
          'ロールで説明できる',
          { title: 'ポリシーからは説明できない', detail: '条件が公開されていない', tone: 'ng' },
          '対象のサービスで説明できる'] }
      ] }],
    footer: '同期用アカウントは対象外。ゲストは自組織のユーザーと同じ扱いになる' },

  // 図35-4
  { id: ID(4), title: 'ユーザーごとのMFAの3つの状態', message: '登録を済ませると「有効」から「強制」へ自動で変わる',
    blocks: [{ type: 'steps', steps: [
      { title: '無効', detail: '既定の状態\nユーザーごとのMFAの対象ではない' },
      { title: '有効', detail: '対象になったが、登録がまだ\n次のサインインで登録を求められる\nレガシ認証は登録が終わるまで使える', tone: 'warn' },
      { title: '強制', detail: '登録済み。サインイン時にMFAが必要\nレガシ認証にはアプリ パスワードが必要', tone: 'ng' }
    ] }],
    footer: '条件付きアクセスやセキュリティ既定値群でMFAを運用するテナントでは、全員が「無効」と表示されるのが正しい', footerStrong: true },

  // 図35-5
  { id: ID(5), title: 'Microsoft による必須化：フェーズ1とフェーズ2', message: '対象のアプリケーションと、MFAなしのときの動作が違う',
    blocks: [{ type: 'matrix', labelWidth: 170, columns: [{ title: 'フェーズ1', icon: 'monitor' }, { title: 'フェーズ2', icon: 'terminal' }],
      rows: [
        { title: '対象', cells: ['Azure portal、Microsoft Entra 管理センター\nMicrosoft Intune 管理センター、Microsoft 365 管理センター', 'Azure CLI、Azure PowerShell\nAzure モバイル アプリ、IaC ツール、REST API'] },
        { title: '開始', cells: ['2024年10月から順次\n（Microsoft 365 管理センターは2025年2月から）', '2025年10月1日から順次'] },
        { title: '対象の操作', cells: ['作成・読み取り・更新・削除のすべて', '作成・更新・削除（読み取りは対象外）'] },
        { title: 'MFAなしのとき', cells: [
          { title: 'サインインにMFAが必要', detail: 'サインインの時点で求められる' },
          { title: 'サインインはできる', detail: '操作の時点で、エラーと追加の認証の要求が返る', tone: 'warn' }] }
      ] }],
    footer: '全ユーザー アカウントが対象（緊急アクセス用も含む）。条件付きアクセスの除外は効かない。ワークロード ID は対象外' },

  // 図35-6
  { id: ID(6), title: '要求はどこで判定されるか', message: 'Entra ID はトークンを発行するときに判定し、必須化フェーズ2はリソース側が操作のときに判定する',
    blocks: [{ type: 'lanes', lanes: [{ id: 'c', title: 'クライアント', icon: 'monitor' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }, { id: 'r', title: 'リソース（Azure Resource Manager）', icon: 'cloud' }],
      steps: [
        { id: 'c0', lane: 'c', row: 0, title: 'サインインする', detail: 'トークンを要求する' },
        { id: 'e0', lane: 'e', row: 0, title: '発行時に判定する', detail: '既定値群・条件付きアクセス\nユーザーごとのMFA・リスク' },
        { id: 'c1', lane: 'c', row: 1, title: 'トークンを受け取る', detail: '条件を満たした場合だけ' },
        { id: 'e1', lane: 'e', row: 1, title: 'トークンを発行する', detail: '満たさなければ発行しない' },
        { id: 'c2', lane: 'c', row: 2, title: 'リソースを操作する', detail: '作成・更新・削除を要求' },
        { id: 'r2', lane: 'r', row: 2, title: '操作の時点で判定', detail: '必須化フェーズ2\nMFAなしならエラー', tone: 'ng' }
      ],
      links: [
        { from: 'c0', to: 'e0', label: 'トークン要求', n: '1' }, { from: 'e0', to: 'e1' },
        { from: 'e1', to: 'c1', label: '発行', n: '2' }, { from: 'c1', to: 'c2' },
        { from: 'c2', to: 'r2', label: '操作', n: '3', dy: -14 }, { from: 'r2', to: 'c2', label: 'MFAが必要', n: '4', dy: 14 }
      ] }],
    footer: 'Entra ID の判定は、満たさないとトークンが出ない。リソース側の判定は、サインインのあとの操作で止まる' },

  // 図35-7
  { id: ID(7), title: '既存のMFAクレームで満たされる流れ', message: '一度MFAを済ませると、次に要求されたときは画面が出ない',
    blocks: [{ type: 'lanes', lanes: [{ id: 'u', title: 'ユーザー', icon: 'user' }, { id: 'e', title: 'Microsoft Entra ID', icon: 'key-round' }, { id: 'a', title: 'アプリ', icon: 'app-window' }],
      steps: [
        { id: 'u0', lane: 'u', row: 0, title: 'アプリAを開く', detail: 'パスワードでサインイン' },
        { id: 'e0', lane: 'e', row: 0, title: 'MFAが必要と判定', detail: 'ポリシーに該当する' },
        { id: 'u1', lane: 'u', row: 1, title: 'MFAを操作する', detail: 'Authenticator など' },
        { id: 'e1', lane: 'e', row: 1, title: 'MFAクレームを記録', detail: 'セッションとトークンに残る' },
        { id: 'a1', lane: 'a', row: 1, title: 'アプリAに入る', detail: 'mfa を含むトークン' },
        { id: 'u2', lane: 'u', row: 2, title: 'アプリBを開く', detail: '同じセッションのまま' },
        { id: 'e2', lane: 'e', row: 2, title: '既存のクレームを確認', detail: 'MFAは満たされている\n画面は出さない' },
        { id: 'a2', lane: 'a', row: 2, title: 'アプリBに入る', detail: 'MFAの操作なし', tone: 'ok' }
      ],
      links: [
        { from: 'u0', to: 'e0', label: 'サインイン', n: '1' }, { from: 'e0', to: 'e1' },
        { from: 'u1', to: 'e1', label: 'MFAを完了', n: '2' }, { from: 'e1', to: 'a1', label: 'トークン', n: '3' },
        { from: 'u2', to: 'e2', label: 'サインイン', n: '4' }, { from: 'e2', to: 'a2', label: 'トークン', n: '5' }
      ] }],
    footer: 'ログには「satisfied by claim in the token」に相当する表示が出る。認証要件が「単一要素」と表示されることもある' },

  // 図35-8
  { id: ID(8), title: 'PRT がMFAクレームを得る2つの経路', message: 'Windows へのサインイン方法によって、MFAクレームの付き方と続き方が変わる',
    blocks: [{ type: 'compare', panels: [
      { title: 'Windows Hello for Business でサインイン', flow: [
        { title: 'Windows にサインインする', detail: 'PIN または生体認証', icon: 'scan-face' },
        { title: 'PRT が発行される', detail: '最初からMFAクレームを持つ', icon: 'key-round' },
        { title: 'アプリのトークンに引き継がれる', detail: 'アプリごとのMFAは求められない', icon: 'app-window' }],
        result: { title: 'PRT の更新のたびに、MFAクレームも更新される', detail: '使い続ける限り、MFAの有効期間が延びる' } },
      { title: 'パスワードでサインイン', flow: [
        { title: 'Windows にサインインする', detail: 'PRT はMFAクレームを持たない', icon: 'lock' },
        { title: 'アプリがMFAを必要とする', detail: 'WAM 経由で、対話的にMFAを行う', icon: 'smartphone' },
        { title: '更新された PRT に刻まれる', detail: 'このときMFAクレームが付く', icon: 'key-round' }],
        result: { title: '継続的には更新されない', detail: '有効期間は、ディレクトリの設定に従う' } }
    ] }],
    footer: 'PRT は資格情報ごとに別々に保持される。あるサインイン方法で得たMFAクレームは、別の方法のトークン要求に混ざらない' },

  // 図35-9
  { id: ID(9), title: '再認証の頻度を決める設定', message: '設定は5つある。どれが効いているかを確かめないと、MFAの回数は説明できない',
    blocks: [{ type: 'grid', groups: [{ title: '一度のサインインやMFAを、どれだけ使い回すか', cols: 3, items: [
      { name: '既定の動作', detail: '90日のローリング ウィンドウ\nパスワード リセットなどで再認証', icon: 'clock' },
      { name: 'サインインしたままにする', detail: 'ブラウザーに永続的な Cookie\n第1要素と第2要素を記憶する', icon: 'cookie' },
      { name: '多要素認証を記憶する（レガシ）', detail: '1〜365日を指定\n90日未満だと Office のMFAが増える', icon: 'history' },
      { name: 'サインインの頻度', detail: '条件付きアクセスで期間を指定\nクライアントとブラウザーの両方に効く', icon: 'timer' },
      { name: '永続的なブラウザー セッション', detail: '条件付きアクセスで指定\n「サインインしたままにする」を上書き', icon: 'app-window' }
    ] }] }],
    footer: '複数の設定が有効なときは、最も厳しいものが再認証のタイミングを決める', footerStrong: true },

  // 図35-10
  { id: ID(10), title: 'フェデレーション先のMFAを受け入れるか：federatedIdpMfaBehavior', message: 'ドメインごとの設定で、IdP が行ったMFAの扱いと、行っていないときの動作が決まる',
    blocks: [{ type: 'matrix', labelWidth: 190, rowHeight: 84, columns: [
      { title: 'acceptIfMfaDoneByFederatedIdp' }, { title: 'enforceMfaByFederatedIdp' }, { title: 'rejectMfaByFederatedIdp' }],
      rows: [
        { title: 'IdP がMFAを\n行っていた', cells: [{ title: '受け入れる', detail: '' }, { title: '受け入れる', detail: '' }, { title: '受け入れない', detail: 'Entra ID がMFAを行う', tone: 'ok' }] },
        { title: 'IdP がMFAを\n行っていない', cells: ['Entra ID がMFAを行う', 'IdP に戻してMFAを行わせる', 'Entra ID がMFAを行う'] },
        { title: '位置づけ', cells: ['どちらの設定もないときの動作', 'IdP 側でMFAを運用する場合', { title: 'Microsoft が強く推奨', detail: 'IdP の侵害によるMFAの回避を防ぐ', tone: 'ok' }] }
      ] }],
    footer: 'この設定は SupportsMfa の後継。federatedIdpMfaBehavior を設定すると、SupportsMfa は無視される' },

  // 図35-11
  { id: ID(11), title: 'ゲストのMFAは、どちらのテナントで行うか', message: 'リソース テナントの「受信の信頼設定」で決まる',
    blocks: [{ type: 'compare', panels: [
      { title: 'MFAの信頼が有効', sub: '相手テナントで済ませたMFAを受け入れる', flow: [
        { title: 'ホーム テナントで認証する', detail: '自分の組織のアカウントを使う', icon: 'log-in' },
        { title: 'リソース テナントがMFAを要求する', detail: '条件付きアクセスは引き続き適用される', icon: 'list-checks' },
        { title: 'ホーム テナントのMFAクレームを確認する', detail: 'なければ、ホーム テナントでMFAが始まる', icon: 'search' }],
        result: { ok: true, title: 'MFAはホーム テナントの1回で済む', detail: 'リソース テナントでの登録は要らない' } },
      { title: 'MFAの信頼が無効', sub: '相手テナントで済ませたMFAを受け入れない', flow: [
        { title: 'ホーム テナントで認証する', detail: '自分の組織のアカウントを使う', icon: 'log-in' },
        { title: 'リソース テナントがMFAを要求する', detail: '条件付きアクセスが適用される', icon: 'list-checks' },
        { title: 'リソース テナントでMFAを行う', detail: 'リソース テナント側にMFAを登録する', icon: 'smartphone' }],
        result: { ok: false, title: 'MFAが両方のテナントで必要になりうる', detail: 'B2B 直接接続の場合は、アクセスがブロックされる' } }
    ] }],
    footer: 'Entra ID 以外の外部ユーザー（Microsoft アカウントなど）は、常にリソース テナントがMFAを担当する' },

  // 図35-12
  { id: ID(12), title: '症状から要求元をたどる', message: '問い合わせの症状ごとに、最初に確認する場所が決まっている',
    blocks: [{ type: 'matrix', labelWidth: 380, columns: [{ title: '最初に確認すること', icon: 'search' }, { title: '関係する仕組み', icon: 'settings' }],
      rows: [
        { title: '特定のユーザーだけ\n毎回MFAが出る', cells: ['ユーザーごとのMFAの状態が\n「有効」「強制」になっていないか', 'ユーザーごとのMFA'] },
        { title: '除外した管理者が\n管理ポータルでMFAを求められる', cells: ['必須化の対象アプリかどうか', 'Microsoft による必須化'] },
        { title: 'ポリシーを作っていないのに\nMFAが出るようになった', cells: ['見覚えのないポリシーがないか\nセキュリティ既定値群が有効でないか', 'Microsoft 管理ポリシー\nセキュリティ既定値群'] },
        { title: 'MFAを求めるポリシーがあるのに\nMFAの画面が出ない', cells: ['「認証の詳細」で、既存のクレームで\n満たされていないか', '既存のMFAクレーム、PRT'] },
        { title: 'Office アプリで\n頻繁にMFAが出る', cells: ['「多要素認証を記憶する」が\n90日未満になっていないか', '再認証の設定'] },
        { title: 'ゲストが\nMFAを2回求められる', cells: ['受信の信頼設定で、相手テナントの\nMFAを信頼しているか', 'クロステナント アクセス設定'] }
      ] }] }
  ,
  // 図35-13
  { id: ID(13), title: '条件付きアクセスでMFAを求める2つの付与の制御', message: 'どの方法でもよいのか、方法まで指定するのかで使い分ける',
    blocks: [{ type: 'matrix', labelWidth: 190, columns: [{ title: '多要素認証を要求する', icon: 'list-checks' }, { title: '認証強度を要求する', icon: 'shield-check' }],
      rows: [
        { title: '満たし方', cells: ['MFAとして認められる方法の\nどれかで満たせばよい', '管理者が指定した方法の組み合わせで\n満たす必要がある'] },
        { title: '指定できる内容', cells: ['方法は指定できない', { title: '組み込みの3種類、または独自の定義', detail: '多要素認証、パスワードレスMFA\nフィッシングに強いMFA' }] },
        { title: '外部認証方法', cells: [{ title: '使える', detail: '', tone: 'ok' }, { title: '現時点では組み合わせて使えない', detail: '外部認証方法を使うテナントは左を選ぶ', tone: 'ng' }] }
      ] }],
    footer: 'どちらも、評価されるのは Entra ID がトークンを発行するとき（第50章）' },

  // 図35-14
  { id: ID(14), title: 'Microsoft 管理ポリシーが有効になるまで', message: '何もしなくても、一定の期間のあとに有効になる',
    blocks: [{ type: 'steps', numbered: true, steps: [
      { title: 'レポート専用で作成される', detail: 'Microsoft が対象のテナントに\n自動で配置する' },
      { title: '通知が届く', detail: '有効化の2週間前に\nメールとメッセージ センターで', tone: 'warn' },
      { title: 'Microsoft が有効にする', detail: '配置から30日以上あと\nレポート専用のままの場合', tone: 'ng' }
    ] }],
    footer: '管理者は、有効・無効の切り替えとユーザーの除外ができる。名前の変更と削除はできない' },

  // 図35-15
  { id: ID(15), title: 'リスクのあるサインインでMFAを求められたとき', message: 'MFAを登録済みかどうかで、結果が分かれる',
    blocks: [{ type: 'compare', panels: [
      { title: 'MFAを登録済みのユーザー', flow: [
        { title: 'ID Protection がリスクを計算する', detail: 'サインインごとに、リアルタイムで', icon: 'triangle-alert' },
        { title: '条件付きアクセスがMFAを要求する', detail: 'サインイン リスクが条件に該当', icon: 'list-checks' },
        { title: 'ユーザーがMFAを完了する', detail: '', icon: 'smartphone' }],
        result: { ok: true, title: 'サインインでき、リスクも解消される', detail: 'ユーザーが自分で修復できる' } },
      { title: 'MFAを未登録のユーザー', flow: [
        { title: 'ID Protection がリスクを計算する', detail: 'サインインごとに、リアルタイムで', icon: 'triangle-alert' },
        { title: '条件付きアクセスがMFAを要求する', detail: 'サインイン リスクが条件に該当', icon: 'list-checks' },
        { title: 'MFAを登録できない', detail: 'リスクのあるセッションでは登録できない', icon: 'lock', tone: 'ng' }],
        result: { ok: false, title: 'ブロックされる（AADSTS53004）', detail: 'リスクが出る前に、登録を済ませておく必要がある' } }
    ] }] },

  // 図35-16
  { id: ID(16), title: 'サインイン ログでMFAを確認する3つの場所', message: '1つの項目だけで判断せず、3つをあわせて読む',
    blocks: [{ type: 'grid', groups: [{ title: 'サインイン ログの1件のイベント', cols: 3, rowHeight: 130, items: [
      { name: '「認証要件」の項目', detail: '求められた認証の段階\n（単一要素か多要素か）\n既存のクレームで満たすと単一要素に見える', icon: 'file-text' },
      { name: '「認証の詳細」タブ', detail: '使われた認証方法\nMFAがどう満たされたか\n拒否された場合はその理由', icon: 'search' },
      { name: '「条件付きアクセス」タブ', detail: '適用されたポリシー\nそれぞれの結果', icon: 'list-checks' }
    ] }] }],
    footer: '記録の直後は「認証の詳細」が不完全なことがある。時間をおいて見直す' },

  // 図35-17
  { id: ID(17), title: '認証方法と amr の値', message: 'mfa の値は、ユーザーがMFAを完了したときにだけトークンに入る',
    blocks: [{ type: 'grid', groups: [
      { title: '単独では mfa が付かない方法', tone: 'weak', cols: 3, rowHeight: 84, items: [
        { name: 'パスワード', detail: 'pwd', icon: 'lock' },
        { name: 'Windows 統合認証', detail: 'wia', icon: 'monitor' }] },
      { title: 'mfa が付く方法', tone: 'ok', cols: 3, rowHeight: 92, items: [
        { name: 'Authenticator のプッシュ通知', detail: 'rsa, ngcmfa, mfa', icon: 'smartphone' },
        { name: 'Authenticator の TOTP', detail: 'totp, mfa', icon: 'timer' },
        { name: 'FIDO2・パスキー', detail: 'fido, mfa', icon: 'key-round' },
        { name: 'Windows Hello for Business', detail: 'hwk, mfa, ngcmfa', icon: 'scan-face' },
        { name: '一時アクセス パス', detail: 'otp, mfa', icon: 'clock' }] },
      { title: '2027年2月から提供終了（第36章）', tone: 'weak', cols: 3, rowHeight: 84, items: [
        { name: 'SMS', detail: 'sms, mfa', icon: 'smartphone' },
        { name: '音声通話', detail: 'tel, mfa', icon: 'smartphone' }] }
    ] }],
    footer: 'パスキーや Windows Hello for Business は、MFAが要求されていないサインインでも mfa が付く' },

  // 図35-18
  { id: ID(18), title: 'デバイスの登録・参加にMFAを求める2つの方法', message: 'どちらか一方だけを使う',
    blocks: [{ type: 'compare', panels: [
      { title: 'デバイス設定で求める', sub: 'テナント全体に一律で効く', flow: [
        { title: 'デバイス設定の項目を「はい」にする', detail: '既定は「いいえ」', icon: 'settings' },
        { title: '登録・参加のときにMFAを求める', detail: '対象や条件は選べない', icon: 'monitor' }] },
      { title: '条件付きアクセスで求める（推奨）', sub: '対象や方法を細かく指定できる', flow: [
        { title: 'ユーザー操作「デバイスの登録または参加」を対象にする', detail: 'MFAまたは認証強度を要求する', icon: 'list-checks' },
        { title: 'デバイス設定の項目は「いいえ」にする', detail: '「はい」のままにしない', icon: 'settings' }] }
    ], shared: { ok: false, label: '両方を有効にすると', title: '条件付きアクセス ポリシーが正しく適用されない', detail: '条件付きアクセスを使う場合は、デバイス設定の項目を「いいえ」にしておく', height: 110 } }] },

  // 図35-19
  { id: ID(19), title: '仕組みを組み合わせたときの動作', message: '併用できないもの、併用すると設計が崩れるもの、片方が効かなくなるものがある',
    blocks: [{ type: 'verdicts', head: ['組み合わせ', '結果'], rows: [
      { cause: 'セキュリティ既定値群 と 条件付きアクセス', detail: '同時には有効にできない', icon: 'toggle-right', ok: false, verdict: '併用できない', vdetail: '条件付きアクセスを使うには、既定値群を無効にする' },
      { cause: 'ユーザーごとのMFA と 条件付きアクセス', detail: '技術的には併存する', icon: 'user', ok: false, verdict: '推奨されない', vdetail: '「強制」のユーザーは、設計に関係なくMFAが出る' },
      { cause: '条件付きアクセスの除外 と 必須化', detail: '除外したアカウントで管理ポータルを使う', icon: 'shield-alert', ok: false, verdict: '除外は効かない', vdetail: '対象アプリではMFAが必要になる' },
      { cause: 'より厳しい条件付きアクセス と 必須化', detail: 'フィッシングに強いMFAを求めるポリシーなど', icon: 'shield-check', ok: true, verdict: '引き続き適用される', vdetail: '必須化より厳しい要件は、そのまま効く' }
    ] }] },

  // 図35-20
  { id: ID(20), title: 'MFAの要求に関する主な変更', message: '日付の入った仕様は変わっていく。いつ時点の動作かを確かめる',
    blocks: [{ type: 'matrix', labelWidth: 220, columns: [{ title: '変更', icon: 'history' }],
      rows: [
        { title: '2019年10月22日以降', cells: ['新しいテナントで、セキュリティ既定値群が有効になりうる'] },
        { title: '2024年7月29日', cells: ['セキュリティ既定値群の、MFA登録の14日間の猶予を廃止'] },
        { title: '2024年10月', cells: ['必須化フェーズ1の開始（Azure portal、Entra 管理センター、Intune 管理センター）'] },
        { title: '2025年2月', cells: ['必須化フェーズ1に Microsoft 365 管理センターを追加'] },
        { title: '2025年10月1日', cells: ['必須化フェーズ2の開始（Azure CLI、Azure PowerShell、REST API など）'] },
        { title: '2026年7月1日', cells: ['フェーズ2の延期が認められる期限。新しいテナントでは既定値群でデバイス コード フローをブロック'] },
        { title: '2026年10月1日', cells: ['ID Protection 側の旧来のリスク ポリシーの廃止（予定として記載）'] }
      ] }] }
];
