# 第35章　MFAの全体像：何がMFAを要求するのか

> **この章の状態**：ドラフト第3版（2026-12-07、図20点）。第1〜3部は公式資料を基に書いた。第4部は検証手順のみで、実機での結果は未取得。本文中の【要確認】は実機または追加の資料で確かめる箇所、【画面】は画面を入れる箇所を示す。
>
> **対象時点**：2026年12月時点の Microsoft Entra ID。日付の入った仕様（必須化の開始日など）は、各節の参考資料の番号で出典を示す。

「さっきはMFAを求められなかったのに、今度は求められた」「このユーザーだけ毎回MFAが出る」「ポリシーから除外したのにMFAが出る」。Microsoft Entra ID の運用で受ける問い合わせの多くは、この形をしています。

原因がすぐに分からないのは、MFAが1つのスイッチではないからです。Entra ID には、MFAを要求する仕組みが複数あり、それぞれが独立して動きます。さらに、要求されても画面にMFAが出ないことがあります。すでに済ませたMFAの記録が、トークンの中に残っているためです。

この章では、MFAの個々の方式（第37〜40章）に入る前に、全体の構造を整理します。どの仕組みがMFAを要求し、要求はどう満たされ、満たした状態はいつまで続くのか。この3つを分けて見られるようになることが、この章の目的です。

---

## 1. 概要

### 1.1 3つの問いに分ける

MFAに関する疑問は、次の3つの問いに分解できます。

| 問い | 内容 | この章での呼び方 |
|---|---|---|
| 誰が要求したのか | どの仕組みが「このサインインにはMFAが必要」と判定したか | 要求元 |
| 何で満たしたのか | その場で操作したのか、過去のMFAの記録で済んだのか | 充足 |
| いつまで有効か | 一度満たしたMFAが、どの範囲と期間で使い回されるか | 持続 |

![図35-1：MFAの疑問を3つの問いに分ける](../images/35-mfa-overview-01.png)

**図35-1**　MFAの疑問を3つの問いに分ける


「MFAが出ない」という同じ症状でも、要求元がそもそも要求していない場合と、要求されたが過去の記録で充足された場合とでは、意味がまったく違います。前者は設定の穴かもしれず、後者は正常な動作です。

### 1.2 MFAを要求する仕組みの一覧

MFAを要求しうる仕組みを、テナント全体に効くものから個別の操作に効くものの順に並べます。

| 要求元 | 誰が設定するか | 必要なライセンス | 細かい制御 |
|---|---|---|---|
| セキュリティ既定値群 | テナント管理者（オンかオフのみ） | 不要 | できない |
| 条件付きアクセス ポリシー | テナント管理者 | Microsoft Entra ID P1 | できる |
| Microsoft 管理の条件付きアクセス ポリシー | Microsoft が作成、管理者が有効・無効と除外を調整 | ポリシーにより異なる | 一部できる |
| ユーザーごとのMFA（レガシ） | テナント管理者（ユーザー単位） | 追加のライセンスは不要[5] | ユーザー単位のみ |
| リスクベースのポリシー（ID Protection） | テナント管理者 | Microsoft Entra ID P2 | できる |
| Microsoft による必須化（Azure と管理ポータル） | Microsoft（テナント側で無効にできない） | 不要 | できない |
| 個別機能の要求（デバイス登録、セキュリティ情報の登録、PIM のロール有効化） | テナント管理者（機能ごと） | 機能により異なる | 機能ごと |
| フェデレーション先の IdP | IdP の管理者 | — | IdP 側 |

テナントの外から来るユーザー（ゲスト）の場合は、これに「相手テナントで済ませたMFAを信頼するか」という設定が加わります（3.7節）。

![図35-2：MFAを要求する仕組みの全体図](../images/35-mfa-overview-02.png)

**図35-2**　MFAを要求する仕組みの全体図

### 1.3 この章で扱わないこと

- 個々の認証方法の動作（Microsoft Authenticator、パスキー、Windows Hello for Business など）は第37〜40章で扱います。
- 認証強度は第41章、MFA済みという情報がトークンやPRTでどう運ばれるかの詳細は第42章で扱います。この章では全体像に必要な範囲だけ触れます。
- 条件付きアクセスの評価の仕組みそのものは第50章で扱います。

---

## 2. 基本

### 2.1 用語

| 用語 | 意味 |
|---|---|
| 第1要素 | サインインで最初に示す資格情報。パスワードなど |
| 第2要素 | 第1要素とは種類の違う、追加の証明。所持（スマートフォン、セキュリティキー）や生体 |
| MFAクレーム | 「このユーザーはMFAを完了した」という、トークンに入る記録 |
| 要求 | あるサインインに対して、MFAが必要だと判定されること |
| 充足 | 要求が満たされること。その場の操作で満たす場合と、既存のMFAクレームで満たす場合がある |

第1要素にパスワードを使わない方式もあります。パスキーや Windows Hello for Business は、それ自体が2つの要素を含むので、最初のサインインだけでMFAクレームが付きます（3.2節）。

### 2.2 セキュリティ既定値群

セキュリティ既定値群は、ライセンスなしで使える、あらかじめ決められた保護の組み合わせです。オンかオフかしか選べません[1]。

含まれる制御は次の6つです[1]。

1. すべてのユーザーにMFAの登録を求める
2. 管理者にMFAを求める
3. 必要なときにユーザーにMFAを求める
4. レガシ認証をブロックする
5. デバイス コード フローをブロックする
6. Azure portal などの特権的な操作を保護する

MFAに関係する動作を整理します。

| 対象 | 動作 |
|---|---|
| 全ユーザー | MFAの登録が必須。以前あった14日間の猶予は、2024年7月29日以降なくなっている[1] |
| 特定の管理者ロール | 登録が済んだあとは、サインインのたびにMFAが必要[1] |
| 一般ユーザー | 「必要なとき」にMFAが出る。いつ出すかは、場所・デバイス・ロール・操作などを基に Microsoft が決める[1] |
| Azure Resource Manager を使うサービス（Azure portal、Microsoft Entra 管理センター、Azure PowerShell、Azure CLI） | 管理者かどうかに関係なく、アクセスする全ユーザーにMFAが必要[1] |

![図35-3：セキュリティ既定値群：誰に、いつMFAが出るか](../images/35-mfa-overview-03.png)

**図35-3**　セキュリティ既定値群：誰に、いつMFAが出るか


「サインインのたびにMFA」の対象になる管理者ロールは、Global Administrator、Application Administrator、Authentication Administrator、Billing Administrator、Cloud Application Administrator、Conditional Access Administrator、Exchange Administrator、Helpdesk Administrator、Password Administrator、Privileged Authentication Administrator、Privileged Role Administrator、Security Administrator、SharePoint Administrator、User Administrator、Authentication Policy Administrator、Identity Governance Administrator の16個です[1]。

一般ユーザーの「必要なとき」の条件は公開されていません。そのため、セキュリティ既定値群のテナントでは「なぜ今回MFAが出たのか」をポリシーから説明することができません。これが、条件付きアクセスとの最大の違いです。

そのほかに押さえておく点があります。

- **使える方法が限られる**：登録は Microsoft Authenticator の通知で行う。Authenticator の確認コードや、他社製アプリの OATH TOTP も使える[1]。
- **同期用アカウントは対象外**：Microsoft Entra Connect とクラウド同期の同期アカウントは、登録もMFAも求められない[1]。
- **ゲストも同じ扱い**：B2B のゲストと B2B 直接接続のユーザーは、自組織のユーザーと同じように扱われる[1]。
- **新しいテナントでは最初から有効な場合がある**：2019年10月22日以降に作成されたテナントは、有効になっている可能性がある。作成直後は、保護が適用されるまで24時間の猶予がある[1]。
- **条件付きアクセスとは併用できない**：条件付きアクセス ポリシーを有効にするには、セキュリティ既定値群を無効にする必要がある[9]。

### 2.3 条件付きアクセス

条件付きアクセスは、「誰が・何に・どんな条件でアクセスするとき・何を求めるか」をポリシーとして書く仕組みです。Microsoft Entra ID P1 以上が必要です[5]。Microsoft は、MFAを求める方法として条件付きアクセスを推奨しています[5]。

MFAを求める付与の制御は2つあります。

| 付与の制御 | 意味 |
|---|---|
| 多要素認証を要求する | MFAとして認められる方法のどれかで満たせばよい |
| 認証強度を要求する | 管理者が指定した方法の組み合わせ（例：フィッシングに強い方法だけ）で満たす必要がある |

![図35-4：条件付きアクセスでMFAを求める2つの付与の制御](../images/35-mfa-overview-13.png)

**図35-4**　条件付きアクセスでMFAを求める2つの付与の制御


外部認証方法（他社のMFAを Entra ID に組み込む方式）は、現時点で認証強度と組み合わせて使えません。外部認証方法を使うテナントでは、「多要素認証を要求する」のほうを使います[10]。

条件付きアクセスが評価されるのは、Entra ID がトークンを発行するときです。ポリシーを変更しても、すでに発行されたトークンにはすぐには反映されません。評価の順序と例外は第50章で扱います。

### 2.4 Microsoft 管理の条件付きアクセス ポリシー

Microsoft が作成し、対象のテナントに自動で配置する条件付きアクセス ポリシーがあります[6]。MFAに関係するものは次のとおりです[6]。

- 管理ポータルにアクセスする管理者にMFAを求める
- すべてのユーザーにMFAを求める
- ユーザーごとのMFAが有効なユーザーにMFAを求める
- リスクのあるサインインにMFAと再認証を求める

動作の特徴は次のとおりです[6]。

- ポリシーは「レポート専用」の状態で作成される。
- レポート専用のまま放置すると、テナントに配置されてから30日以上たったあとに、Microsoft が有効にする。有効化の2週間前に、メールとメッセージ センターで通知がある。
- 管理者は、有効・無効の切り替えと、ユーザーの除外ができる。名前の変更と削除はできない。
- Microsoft がポリシーを更新することがある。管理者が設定した除外は保持される。

![図35-5：Microsoft 管理ポリシーが有効になるまで](../images/35-mfa-overview-14.png)

**図35-5**　Microsoft 管理ポリシーが有効になるまで

運用上の意味は、「自分で作っていないポリシーがMFAを要求することがある」という点です。条件付きアクセスの一覧に見覚えのないポリシーがあれば、まずこれを疑います。

### 2.5 ユーザーごとのMFA（レガシ）

ユーザーごとのMFAは、ユーザー1人ずつにMFAを有効にする、古い方式です。ユーザーは3つの状態のどれかを持ちます[2]。

| 状態 | 意味 | レガシ認証 | ブラウザーと先進認証 |
|---|---|---|---|
| 無効（Disabled） | 既定。ユーザーごとのMFAの対象ではない | 影響なし | 影響なし |
| 有効（Enabled） | 対象になったが、登録がまだの状態 | 登録が終わるまで使える | 次のサインインで登録を求められる |
| 強制（Enforced） | 登録が済み、MFAが必須の状態 | アプリ パスワードが必要 | サインイン時にMFAが必要 |

![図35-6：ユーザーごとのMFAの3つの状態](../images/35-mfa-overview-04.png)

**図35-6**　ユーザーごとのMFAの3つの状態


「有効」のユーザーが登録を済ませると、状態は自動的に「強制」に変わります[2]。

この方式でMFAが有効になったユーザーは、サインインのたびにMFAを行います。例外は、信頼済みIPからのサインインと、「信頼済みデバイスでMFAを記憶する」機能を使っている場合です[2]。

誤解しやすい点が2つあります。

- **条件付きアクセスやセキュリティ既定値群でMFAを求めていても、この状態は変わらない**。条件付きアクセスでMFAを運用しているテナントでは、全ユーザーが「無効」と表示されるのが正しい状態である[1][2]。
- **条件付きアクセスと併用しない**。Microsoft は、条件付きアクセスを使う場合はユーザーごとのMFAを有効にも強制にもしないよう明記している[2]。併用すると、条件付きアクセスの設計とは無関係に、そのユーザーだけ毎回MFAが出る。

「このユーザーだけ毎回MFAが出る」という問い合わせでは、ユーザーごとのMFAの状態が残っていないかを最初に確認します。

### 2.6 リスクベースのポリシー（ID Protection）

Microsoft Entra ID Protection は、サインインごとにリスクの度合いを計算します。この値は条件付きアクセスに渡され、「サインイン リスクが中以上ならMFAを求める」といったポリシーに使えます。Microsoft Entra ID P2 が必要です[7]。

- リスクのあるサインインでMFAを完了すると、ユーザーは自分でリスクを解消できる[7]。
- リスクのあるセッションの最中には、MFAの登録ができない。MFAを登録していないユーザーがサインイン リスクのポリシーに当たると、ブロックされ、エラー AADSTS53004 になる[8]。
- ID Protection 側で設定する旧来のリスク ポリシーは、2026年10月1日に廃止されると公式文書に書かれている[7]。現在は条件付きアクセス側で構成する。【要確認：廃止が予定どおり実施されたか】

![図35-7：リスクのあるサインインでMFAを求められたとき](../images/35-mfa-overview-15.png)

**図35-7**　リスクのあるサインインでMFAを求められたとき

ID Protection には、MFAの登録だけを求めるポリシーもあります。これはサインインのたびにMFAを求めるものではなく、登録の状況だけを確認して、未登録なら登録を促します[7]。

### 2.7 Microsoft による必須化（Azure と管理ポータル）

2024年から、Microsoft は Azure と管理ポータルへのサインインにMFAを必須にしています。これはテナント側の設定ではなく、対象のアプリケーション側が要求します[3]。

| 段階 | 対象 | 開始 | 対象の操作 |
|---|---|---|---|
| フェーズ1 | Azure portal、Microsoft Entra 管理センター、Microsoft Intune 管理センター | 2024年10月から順次 | 作成・読み取り・更新・削除のすべて |
| フェーズ1 | Microsoft 365 管理センター | 2025年2月から順次 | 同上 |
| フェーズ2 | Azure CLI、Azure PowerShell、Azure モバイル アプリ、IaC ツール、REST API | 2025年10月1日から順次 | 作成・更新・削除（読み取りは対象外） |

![図35-8：Microsoft による必須化：フェーズ1とフェーズ2](../images/35-mfa-overview-05.png)

**図35-8**　Microsoft による必須化：フェーズ1とフェーズ2


運用で重要なのは次の点です[3]。

- **すべてのユーザー アカウントが対象**。緊急アクセス用アカウント（break glass）も例外ではない。
- **条件付きアクセスの除外は効かない**。条件付きアクセスで除外や例外を設定していても、この必須化には適用されない。
- **ワークロード ID は対象外**。マネージド ID とサービス プリンシパルは影響を受けない。ユーザー アカウントをサービス アカウントとして使っている自動化は影響を受ける。
- **ROPC フローはMFAと両立しない**。ユーザー名とパスワードを直接送る方式のスクリプトは、動かなくなる。
- **サインイン ログには、MFAを要求したアプリケーションが要求元として記録される**。

「条件付きアクセスから除外した管理者アカウントなのに、Azure portal でMFAを求められる」という症状は、この必須化で説明できます。

### 2.8 日常の監視で見る状態

MFAの要求と充足は、サインイン ログで確認します。見る場所は3つです。

| 場所 | 分かること |
|---|---|
| 「認証要件」の項目 | そのサインインに求められた認証の段階（単一要素か多要素か） |
| 「認証の詳細」タブ | 使われた認証方法と、MFAがどう満たされたか、または拒否された理由 |
| 「条件付きアクセス」タブ | 適用されたポリシーと、それぞれの結果 |

![図35-9：サインイン ログでMFAを確認する3つの場所](../images/35-mfa-overview-16.png)

**図35-9**　サインイン ログでMFAを確認する3つの場所


「認証要件」が「単一要素」と表示されていても、MFAが不要だったとは限りません（3.3節）。

---

## 3. 詳細

### 3.1 要求はどこで判定されるか

要求元によって、判定する場所が違います。

| 判定する場所 | 要求元 | 特徴 |
|---|---|---|
| Entra ID（トークンを発行するとき） | セキュリティ既定値群、条件付きアクセス、Microsoft 管理ポリシー、ユーザーごとのMFA、リスクベースのポリシー | 条件を満たさないとトークンが発行されない |
| リソース側 | 必須化のフェーズ2（Azure Resource Manager） | サインインはできる。操作の時点でエラーになる |
| フェデレーション先の IdP | IdP 側のMFA | Entra ID は結果をクレームとして受け取る |

![図35-10：要求はどこで判定されるか](../images/35-mfa-overview-06.png)

**図35-10**　要求はどこで判定されるか


必須化のフェーズ2は、Azure Resource Manager のサーバー側で強制されます。対象は `https://management.azure.com` に送られる要求です[3]。そのため、MFAなしでサインインしたユーザーでも、フェーズ2の対象アプリを開くことはできます。リソースを作成・更新・削除しようとした時点で、「MFAでサインインする必要がある」というエラーと、追加の認証を求める応答（クレーム チャレンジ）が返ります。クライアントによっては、この応答を受けてMFAの画面を出しますが、エラーを表示するだけのクライアントもあります[3]。

この違いから、Microsoft は、条件付きアクセスかセキュリティ既定値群であらかじめMFAを済ませておくことを勧めています[3]。

### 3.2 充足：MFAクレームと amr

ユーザーがMFAを完了すると、発行されるトークンにその記録が入ります。OIDC のトークンでは `amr`（認証方法の参照）というクレームの配列に、使われた方法が並びます[11]。

主な認証方法と `amr` の値の対応は次のとおりです[11]。

| 認証方法 | `amr` の値 |
|---|---|
| パスワード | `pwd` |
| Authenticator のプッシュ通知 | `rsa`, `ngcmfa`, `mfa` |
| Authenticator の TOTP | `totp`, `mfa` |
| SMS（2027年2月から提供終了。第36章） | `sms`, `mfa` |
| 音声通話（2027年2月から提供終了。第36章） | `tel`, `mfa` |
| FIDO2 セキュリティ キー、パスキー | `fido`, `mfa` |
| Windows Hello for Business | `hwk`, `mfa`, `ngcmfa` |
| 一時アクセス パス | `otp`, `mfa` |
| Windows 統合認証（Kerberos） | `wia` |

![図35-11：認証方法と amr の値](../images/35-mfa-overview-17.png)

**図35-11**　認証方法と amr の値


`mfa` の値は、ユーザーがMFAを完了したときにだけ入ります[11]。SAML では同じ意味の値が `multipleauthn` です[11]。

表から分かるとおり、パスキーや Windows Hello for Business は、それ単独で `mfa` が付きます。つまり、MFAが要求されていないサインインでも、ユーザーがこれらの方法を選べば、MFAクレームを持ったトークンが発行されます。

### 3.3 既存のクレームで満たされる場合

MFAが要求されても、ユーザーがすでにMFAクレームを持っていれば、画面には何も出ません。これがログの読み方を難しくします。

公式文書は、次の動作を説明しています[4]。

- ユーザーは最初の対話型サインインで、要求されていなくても強い認証方法を使える。その場合、MFAクレームを受け取る。
- リソース側は、認証のたびに新しいクレームを求めるのではなく、ユーザーがすでに持っているクレームを確認する。
- その結果、アプリケーションにMFAの要件があっても、サインイン ログ上は「単一要素」と表示されることがある。過去のMFAクレームが受け入れられ、そのサインインではMFAが要求も記録もされなかったためである。

![図35-12：既存のMFAクレームで満たされる流れ](../images/35-mfa-overview-07.png)

**図35-12**　既存のMFAクレームで満たされる流れ

したがって、`authenticationRequirement`（認証要件）の値だけで判断してはいけません。MFAの詳細と、元になった認証方法の両方を確認します[4]。

「認証の詳細」には、MFAがどう満たされたかが表示されます。主なものを挙げます[4]。

| 表示 | 意味 |
|---|---|
| completed in the cloud | Entra ID 上でMFAを完了した |
| satisfied by claim in the token | トークン内の既存のクレームで満たされた |
| satisfied by claim provided by external provider | 外部のプロバイダーが出したクレームで満たされた |
| satisfied by strong authentication | 強い認証方法で満たされた |
| skipped due to location | 場所を理由に省略された |
| skipped due to remembered device | 記憶済みのデバイスのため省略された |
| skipped due to registered device | 登録済みのデバイスのため省略された |
| skipped due to app password | アプリ パスワードのため省略された |
| registration prompted | 登録を求められた |

注意点が1つあります。サインインのイベントが記録された直後は、「認証の詳細」が不完全または不正確なことがあります。「satisfied by claim in the token」が誤って表示される例が知られています[4]。記録の直後に結論を出さず、時間をおいて見直します。

### 3.4 PRT とMFAクレーム

Microsoft Entra 参加またはハイブリッド参加したデバイスでは、PRT（プライマリ更新トークン）がアプリ間のシングル サインオンを担います。PRT がMFAクレームを持っていれば、そこから発行されるアプリ用のトークンにもMFAクレームが引き継がれます。アプリごとにMFAを求められないのは、この仕組みによります[12]。

Windows で PRT がMFAクレームを得る経路は2つです[12]。

| 経路 | MFAクレームの更新 |
|---|---|
| Windows Hello for Business でサインインする | PRT が更新されるたびにMFAクレームも更新される。使い続ける限り、MFAの有効期間は延び続ける |
| アプリのトークン要求の途中で、対話的にMFAを行う（WAM 経由） | そのとき更新された PRT にMFAクレームが刻まれる。継続的には更新されず、有効期間はディレクトリの設定に従う |

![図35-13：PRT がMFAクレームを得る2つの経路](../images/35-mfa-overview-08.png)

**図35-13**　PRT がMFAクレームを得る2つの経路


Windows 10 以降は、資格情報ごとに PRT を分けて保持します。Windows Hello for Business 用、パスワード用、スマート カード用が別々です。これにより、ある資格情報で得たMFAクレームが、別の資格情報のトークン要求に混ざりません[12]。

この仕組みから、次のことが説明できます。同じユーザーが同じデバイスを使っていても、Windows Hello for Business でサインインした日はMFAが出ず、パスワードでサインインした日はMFAが出る、ということが起こります。

なお、PRT の発行時には条件付きアクセス ポリシーは評価されません[12]。PRT の詳細は第46章で扱います。

### 3.5 持続：一度のMFAはいつまで有効か

再認証の頻度を決める設定は複数あります[13]。

| 設定 | 動作 |
|---|---|
| 既定の動作 | サインインの頻度は90日のローリング ウィンドウ。パスワードのリセット、90日を超える無操作などで再認証になる |
| サインインしたままにする | ブラウザーに永続的な Cookie を置く。第1要素と第2要素の両方を記憶する。ブラウザーでの認証だけに効く |
| 多要素認証を記憶する（レガシ） | 1〜365日を指定。ブラウザーに永続的な Cookie を置く |
| サインインの頻度（条件付きアクセス） | 管理者が期間を指定。クライアントとブラウザーの両方で、第1要素と第2要素に適用される |
| 永続的なブラウザー セッション（条件付きアクセス） | ブラウザーを閉じてもサインインを維持する。「サインインしたままにする」の設定を上書きする |

![図35-14：再認証の頻度を決める設定](../images/35-mfa-overview-09.png)

**図35-14**　再認証の頻度を決める設定


複数の設定があるときは、最も厳しいものが再認証のタイミングを決めます。たとえば「サインインしたままにする」と「多要素認証を記憶する（14日）」の両方が有効なら、ユーザーは14日ごとに再認証します[13]。

「多要素認証を記憶する」には、直感に反する動作があります。この設定はWebアプリでの認証回数を減らしますが、Office などの先進認証クライアントでは逆に増やします。これらのクライアントは通常、パスワードのリセット後か90日の無操作後にしかMFAを求めません。90日より短い値を設定すると、その既定より頻繁にMFAが出るようになります[13]。

Entra ID に ID を持たないデバイス（未登録のデバイス）では、MFAが何度も出ることがあります。アプリごとに別々の更新トークンを持ち、共有されないためです。各アプリが、自分の更新トークンをMFAで検証するよう求めます[13]。

「再認証が少ないと危険」という感覚に対して、Microsoft は、頻繁に資格情報を求めることは逆効果になりうると説明しています。考えずに入力する習慣が付くと、偽の画面にも入力してしまうためです。また、パスワードの変更、デバイスの非準拠、アカウントの無効化などが起きれば、セッションは取り消されます[13]。

### 3.6 フェデレーション：IdP が行ったMFAを受け入れるか

フェデレーション ドメインでは、MFAを Entra ID が行う場合と、フェデレーション先の IdP（AD FS など）が行う場合があります。どちらを採用するかは、ドメインごとの設定 `federatedIdpMfaBehavior` で決まります[14]。

| 値 | 動作 |
|---|---|
| `acceptIfMfaDoneByFederatedIdp` | IdP がMFAを行っていれば受け入れる。行っていなければ、Entra ID がMFAを行う |
| `enforceMfaByFederatedIdp` | IdP がMFAを行っていれば受け入れる。行っていなければ、IdP に戻してMFAを行わせる |
| `rejectMfaByFederatedIdp` | IdP が行ったMFAを受け入れない。常に Entra ID がMFAを行う |

![図35-15：フェデレーション先のMFAを受け入れるか](../images/35-mfa-overview-10.png)

**図35-15**　フェデレーション先のMFAを受け入れるか


この設定は、以前の `SupportsMfa` プロパティの後継です。両者の関係は次のとおりです[14]。

- `federatedIdpMfaBehavior` を設定すると、`SupportsMfa` は無視される。
- `federatedIdpMfaBehavior` を一度も設定していなければ、`SupportsMfa` が引き続き使われる。
- どちらも設定していなければ、`acceptIfMfaDoneByFederatedIdp` の動作になる。

IdP が「MFAを行った」と Entra ID に伝える手段は、トークン内のクレーム（AD FS では `multipleauthn`）です[15]。既定の `acceptIfMfaDoneByFederatedIdp` では、このクレームが信頼されます。オンプレミスのアカウントや IdP が侵害されると、このクレームを偽ってMFAを回避される恐れがあります。Microsoft は、他社のMFAプロバイダーを IdP 側で使っている場合を除き、`rejectMfaByFederatedIdp` を強く推奨しています[14]。

### 3.7 ゲスト：相手テナントのMFAを信頼するか

ほかの Entra テナントから来るユーザーは、まず自分のテナント（ホーム テナント）で認証します。そのあと、アクセス先のテナント（リソース テナント）の条件付きアクセスが評価されます。このとき、リソース テナントのクロステナント アクセス設定にある「受信の信頼設定」が、MFAをどこで行うかを決めます[16]。

| 信頼設定 | 動作 |
|---|---|
| MFAの信頼が有効 | ユーザーのセッションに、ホーム テナントでMFAを完了したというクレームがあるかを確認する。なければ、ホーム テナントでMFAが始まる |
| MFAの信頼が無効 | リソース テナントがMFAを求める。ユーザーはリソース テナント側にMFAを登録する必要がある |

![図35-16：ゲストのMFAは、どちらのテナントで行うか](../images/35-mfa-overview-11.png)

**図35-16**　ゲストのMFAは、どちらのテナントで行うか


信頼を有効にしても、リソース テナントのMFAポリシーは引き続き適用されます。ホーム テナントでMFAを済ませたユーザーが、リソース テナントで再度MFAを行わずに済む、という意味です[16]。

B2B コラボレーション（ゲスト）と B2B 直接接続では、信頼を無効にしたときの動作が違います[16]。

- **B2B コラボレーション**：リソース テナントがMFAを求める。
- **B2B 直接接続**：アクセスがブロックされる。条件付きアクセスでMFAを求めるテナントが B2B 直接接続を使うには、MFAの信頼を有効にする必要がある。

Entra ID 以外の外部ユーザー（Microsoft アカウント、ソーシャル ID など）については、常にリソース テナントがMFAを担当します[16]。

ゲストの詳細は第64章で扱います。

### 3.8 個別の機能が要求するMFA

サインイン全体ではなく、特定の操作にMFAを求める設定があります。

**デバイスの登録と参加**

デバイス設定に「Microsoft Entra へのデバイスの登録または参加に多要素認証を要求する」という項目があります。既定は「いいえ」です[17]。

同じことは、条件付きアクセスのユーザー操作「デバイスの登録または参加」でも実現できます。Microsoft はこちらを推奨しています。条件付きアクセスのほうを使う場合は、デバイス設定の項目を「いいえ」にしておく必要があります。「はい」のままだと、条件付きアクセス ポリシーが正しく適用されません[17]。

![図35-17：デバイスの登録・参加にMFAを求める2つの方法](../images/35-mfa-overview-18.png)

**図35-17**　デバイスの登録・参加にMFAを求める2つの方法

**セキュリティ情報の登録**

統合登録（MFAとパスワード リセットの方法をまとめて登録する画面）は、既定で、MFAが可能なユーザーに対して、セキュリティ情報の登録や管理の前に強い認証を求めます[18]。「MFAの方法を変更しようとしたらMFAを求められた」のは、この動作です。

**PIM のロール有効化**

Privileged Identity Management では、ロールを有効化するときにMFAを求める設定ができます。ただし、ユーザーがそのセッションですでに強い資格情報で認証しているか、MFAを済ませていれば、有効化の時点ではMFAが出ないことがあります[19]。有効化のたびに必ず認証させたい場合は、条件付きアクセスの認証コンテキストと認証強度を組み合わせます[19]。

これは3.3節と同じ構造です。「MFAを要求する」設定は、「その場で操作させる」ことを保証しません。

### 3.9 仕組みを組み合わせたときの動作

| 組み合わせ | 動作 |
|---|---|
| セキュリティ既定値群 と 条件付きアクセス | 併用できない。条件付きアクセス ポリシーを有効にするには、セキュリティ既定値群を無効にする[9] |
| ユーザーごとのMFA と 条件付きアクセス | 技術的には併存するが、推奨されない。ユーザーごとのMFAが「強制」のユーザーは、条件付きアクセスの設計に関係なくMFAが出る[2] |
| 条件付きアクセスの除外 と 必須化 | 除外は必須化には効かない。対象アプリではMFAが必要[3] |
| 条件付きアクセス（より厳しい要件） と 必須化 | フィッシングに強いMFAなど、より厳しい条件付きアクセス ポリシーは引き続き適用される[3] |
| 複数の条件付きアクセス ポリシー | 該当するすべてのポリシーの制御が適用される（第50章） |

![図35-18：仕組みを組み合わせたときの動作](../images/35-mfa-overview-19.png)

**図35-18**　仕組みを組み合わせたときの動作


### 3.10 時期による違い

| 時期 | 変更 | 出典 |
|---|---|---|
| 2019年10月22日以降 | 新しいテナントでセキュリティ既定値群が有効になりうる | [1] |
| 2024年7月29日 | セキュリティ既定値群の、MFA登録の14日間の猶予を廃止 | [1] |
| 2024年10月 | 必須化フェーズ1の開始（Azure portal、Entra 管理センター、Intune 管理センター） | [3] |
| 2025年2月 | 必須化フェーズ1に Microsoft 365 管理センターを追加 | [3] |
| 2025年10月1日 | 必須化フェーズ2の開始（Azure CLI、PowerShell、REST API など） | [3] |
| 2026年7月1日 | フェーズ2の延期が認められる期限。新しいテナントでは、セキュリティ既定値群の一部としてデバイス コード フローをブロック | [1][3] |
| 2026年10月1日 | ID Protection 側の旧来のリスク ポリシーの廃止（予定として記載） | [7] |

![図35-19：MFAの要求に関する主な変更](../images/35-mfa-overview-20.png)

**図35-19**　MFAの要求に関する主な変更


---

## 4. 実機で確かめる

> この部は検証手順のみを書いています。結果の画面と値は未取得です。検証は自社の検証用テナントで行い、顧客のテナントでは行いません。

### 4.1 状態を変える操作と戻し方

| 操作 | 影響 | 戻し方 |
|---|---|---|
| テスト ユーザーの作成 | ユーザーが1つ増える | 検証後に削除する |
| 条件付きアクセス ポリシーの作成 | 対象をテスト ユーザーに限定すれば、ほかのユーザーに影響しない | ポリシーを削除する |
| テスト ユーザーのユーザーごとのMFAを「強制」にする | そのユーザーだけ毎回MFAになる | 「無効」に戻す |
| テスト用アプリの登録 | アプリが1つ増える | 検証後に削除する |

確認1は読み取りだけで、状態を変えません。

セキュリティ既定値群のオンとオフは、テナント全体に影響します。この章の検証では切り替えません。

### 4.2 準備

- 検証用テナント（Microsoft Entra ID P1 以上。確認6は P2 が必要）
- テスト ユーザー2つ（どちらも管理者ロールなし、MFAの方法を登録済み）
- Microsoft Graph PowerShell SDK
- 条件付きアクセス管理者以上のロールを持つ管理者アカウント

【要確認：検証に使ったテナントのライセンス、PowerShell モジュールのバージョン、検証日】

### 4.3 確認1：このテナントで何がMFAを要求しうるかを棚卸しする

1.2節の表に沿って、自分のテナントでどの仕組みが有効かを順に確認します。

**(1) セキュリティ既定値群**

Microsoft Entra 管理センターで、[Entra ID] → [概要] → [プロパティ] → [セキュリティの既定値の管理] を開きます[1]。

PowerShell では次のように確認します。【要確認：コマンドと出力】

```powershell
Connect-MgGraph -Scopes 'Policy.Read.All'
Get-MgPolicyIdentitySecurityDefaultEnforcementPolicy | Format-List DisplayName, IsEnabled
```

【画面：セキュリティ既定値群の設定画面】

**(2) 条件付きアクセス ポリシー（Microsoft 管理のものを含む）**

[Entra ID] → [条件付きアクセス] → [ポリシー] で一覧を見ます。自分で作っていないポリシーがないか、状態が「レポート専用」のものがないかを確認します。

```powershell
Get-MgIdentityConditionalAccessPolicy |
    Select-Object DisplayName, State,
        @{n='GrantControls'; e={ $_.GrantControls.BuiltInControls -join ',' }},
        @{n='AuthStrength';  e={ $_.GrantControls.AuthenticationStrength.DisplayName }}
```

【要確認：Microsoft 管理のポリシーが一覧でどう区別されるか】

**(3) ユーザーごとのMFA**

[Entra ID] → [ユーザー] → [すべてのユーザー] → [ユーザーごとのMFA] を開き、「有効」「強制」のユーザーが残っていないかを確認します[2]。

Graph API では、ユーザーごとの認証要件から状態を取得できます[20]。【要確認：エンドポイントと必要なアクセス許可】

```powershell
$userId = '<ユーザーのオブジェクト ID>'
Invoke-MgGraphRequest -Method GET `
    -Uri "https://graph.microsoft.com/beta/users/$userId/authentication/requirements"
```

**(4) 必須化の適用状況**

グローバル管理者で Azure portal にサインインし、`https://aka.ms/managemfaforazure`（フェーズ1）と `https://aka.ms/postponePhase2MFA`（フェーズ2）を開きます。適用が始まっていれば、その旨のバナーが表示されます[3]。

【画面：フェーズ1とフェーズ2の確認画面】

**(5) フェデレーション ドメインの設定**（フェデレーションを使っている場合のみ）

```powershell
Get-MgDomainFederationConfiguration -DomainId '<フェデレーション ドメイン名>' |
    Format-List FederatedIdpMfaBehavior
```

値が空の場合の動作は3.6節のとおりです。

**(6) デバイス設定とクロステナント アクセス設定**

- [Entra ID] → [デバイス] → [デバイス設定] で、「デバイスの登録または参加に多要素認証を要求する」の値を確認する[17]。
- [External Identities] → [クロステナント アクセス設定] → [既定の設定] と各組織の設定で、受信の信頼設定を確認する[16]。

**記録する表**

| 要求元 | このテナントでの状態 |
|---|---|
| セキュリティ既定値群 | 【要確認】 |
| 条件付きアクセス（自作） | 【要確認：MFAを求めるポリシーの数と対象】 |
| Microsoft 管理ポリシー | 【要確認】 |
| ユーザーごとのMFA（有効・強制のユーザー数） | 【要確認】 |
| リスクベースのポリシー | 【要確認】 |
| 必須化フェーズ1・フェーズ2 | 【要確認】 |
| デバイス設定のMFA要求 | 【要確認】 |
| 受信の信頼設定（MFA） | 【要確認】 |

### 4.4 確認2：条件付きアクセスが要求したMFAを、ログで特定する

1. テスト ユーザーAだけを対象に、すべてのリソースに「多要素認証を要求する」条件付きアクセス ポリシーを作成し、有効にする。
2. InPrivate ウィンドウで、テスト ユーザーAとして `https://myapps.microsoft.com` にサインインする。パスワードのあとにMFAを求められることを確認する。
3. 数分待ってから、[Entra ID] → [監視と正常性] → [サインイン ログ] で該当のイベントを開く。

確認する項目は次のとおりです。

| 項目 | 期待される内容 | 実際の結果 |
|---|---|---|
| 認証要件 | 多要素認証 | 【要確認】 |
| 「認証の詳細」タブ | 第1要素（パスワード）と第2要素の2行。第2要素の結果の詳細は「completed in the cloud」に相当する表示[4] | 【要確認】 |
| 「条件付きアクセス」タブ | 手順1のポリシーが「成功」 | 【要確認】 |

【画面：サインイン ログの3つのタブ】

### 4.5 確認3：既存のクレームで満たされたときのログを見る

1. 確認2のブラウザーを閉じずに、同じセッションで別のアプリ（例：`https://outlook.office.com`）を開く。MFAを求められないことを確認する。
2. サインイン ログで、あとから開いたアプリのイベントを開く。

| 項目 | 期待される内容 | 実際の結果 |
|---|---|---|
| MFAの画面 | 表示されない | 【要確認】 |
| 「認証の詳細」タブ | 「satisfied by claim in the token」に相当する表示[4] | 【要確認】 |
| 認証要件 | 【要確認：多要素認証と表示されるか、単一要素と表示されるか】 | 【要確認】 |

3.3節で説明したとおり、認証要件の表示は場合によって変わります。この検証で、自分のテナントでの表示を記録しておきます。

記録の直後は表示が不正確なことがあるので、イベントの発生から時間をおいて確認します[4]。【要確認：正確な表示になるまでの時間】

### 4.6 確認4：ユーザーごとのMFAが、条件付きアクセスと無関係に効くことを確かめる

1. テスト ユーザーBを、条件付きアクセスのMFAポリシーの対象外にする（確認2のポリシーはユーザーAだけが対象なので、そのままでよい）。
2. テスト ユーザーBのユーザーごとのMFAを「強制」にする。
3. InPrivate ウィンドウで、テスト ユーザーBとしてサインインする。MFAを求められることを確認する。
4. サインイン ログで該当のイベントを開く。

| 項目 | 期待される内容 | 実際の結果 |
|---|---|---|
| MFAの画面 | 表示される | 【要確認】 |
| 「条件付きアクセス」タブ | MFAを求めるポリシーは適用されていない | 【要確認】 |
| MFAを要求した仕組みが、ログのどこに表示されるか | 【要確認：要求元がユーザーごとのMFAであると分かる表示があるか】 | 【要確認】 |

検証が終わったら、テスト ユーザーBのユーザーごとのMFAを「無効」に戻します。

### 4.7 確認5：トークンの amr を見る

1. 検証用テナントにテスト用のアプリを登録する（シングルページ アプリ、リダイレクト URI は `https://jwt.ms`）。ID トークンの発行を有効にする。
2. 省略可能な要求として、ID トークンに `amr` を追加する[11]。【要確認：v2.0 のトークンで `amr` を出すために必要な設定】
3. 次の2通りでサインインし、`https://jwt.ms` に表示される ID トークンの `amr` を比べる。

| サインインの方法 | 期待される `amr` | 実際の結果 |
|---|---|---|
| パスワードのみ（MFAの要求なし） | `pwd` | 【要確認】 |
| パスワードと Authenticator のプッシュ通知 | `pwd`, `rsa`, `ngcmfa`, `mfa` | 【要確認】 |
| パスキー（登録している場合） | `fido`, `mfa` | 【要確認】 |

検証用テナントのテスト ユーザーで発行したトークンだけを使います。実際の業務で使うトークンを、外部のサイトに貼り付けてはいけません。

### 4.8 確認6：必須化が要求元として記録されることを確かめる

1. 条件付きアクセスのMFAポリシーから除外されているアカウントで、Azure portal にサインインする。
2. MFAを求められることを確認する。
3. サインイン ログで、MFAの要求元がどう記録されているかを確認する[3]。

| 項目 | 期待される内容 | 実際の結果 |
|---|---|---|
| MFAの画面 | 表示される | 【要確認】 |
| 要求元の表示 | MFAを要求したアプリケーションが記録される[3] | 【要確認：表示される項目名と値】 |

【画面：必須化によるMFAのサインイン ログ】

### 4.9 障害の調べ方

![図35-20：症状から要求元をたどる](../images/35-mfa-overview-12.png)

**図35-20**　症状から要求元をたどる

| 症状 | 最初に確認すること | 参照する節 |
|---|---|---|
| 特定のユーザーだけ毎回MFAが出る | ユーザーごとのMFAの状態が「有効」「強制」になっていないか | 2.5 |
| 条件付きアクセスから除外したのに、管理ポータルでMFAが出る | 必須化の対象アプリかどうか | 2.7 |
| ポリシーを作っていないのにMFAが出るようになった | Microsoft 管理ポリシーが有効になっていないか。セキュリティ既定値群が有効になっていないか | 2.2、2.4 |
| MFAを求めるポリシーがあるのに、MFAの画面が出ない | 「認証の詳細」で、既存のクレームで満たされていないか。Windows Hello for Business やパスキーでサインインしていないか | 3.3、3.4 |
| ログが「単一要素」なのに、MFAポリシーは成功している | 過去のMFAクレームが受け入れられていないか | 3.3 |
| Webでは出ないのに、Office アプリで頻繁にMFAが出る | 「多要素認証を記憶する」が90日未満で設定されていないか | 3.5 |
| 未登録のデバイスで、アプリごとにMFAが出る | デバイスが Entra ID に登録または参加しているか | 3.5 |
| Azure CLI のスクリプトが、作成や更新の操作でだけ失敗する | 必須化フェーズ2。ユーザー アカウントで自動化していないか | 2.7、3.1 |
| ゲストがMFAを2回求められる | 受信の信頼設定で、相手テナントのMFAを信頼しているか | 3.7 |
| リスクのあるサインインで、MFAではなくブロックになる（AADSTS53004） | ユーザーがMFAを登録済みか | 2.6 |
| フェデレーション ユーザーのMFAが Entra ID 側で出ない | `federatedIdpMfaBehavior` の値 | 3.6 |

---

## まとめ

### 振り返りの問いと答え

**問1　MFAを要求する仕組みには、どんなものがあるか。**

セキュリティ既定値群、条件付きアクセス、Microsoft 管理の条件付きアクセス ポリシー、ユーザーごとのMFA、リスクベースのポリシー、Microsoft による必須化、個別機能の要求（デバイス登録、セキュリティ情報の登録、PIM のロール有効化）、フェデレーション先の IdP です。それぞれ独立して判定します。

**問2　条件付きアクセスから除外したアカウントが、Azure portal でMFAを求められるのはなぜか。**

Microsoft による必須化は、対象アプリケーション側が要求するもので、条件付きアクセスの除外は適用されません。緊急アクセス用アカウントも対象です。

**問3　MFAを求めるポリシーが成功しているのに、ユーザーがMFAの操作をしていないことがあるのはなぜか。**

ユーザーがすでにMFAクレームを持っているためです。同じセッションで先にMFAを済ませた場合、Windows Hello for Business やパスキーのようにそれ自体でMFAクレームが付く方法でサインインした場合、PRT がMFAクレームを持っている場合などです。

**問4　サインイン ログの「認証要件」が「単一要素」なら、MFAは不要だったと言えるか。**

言えません。過去のMFAクレームが受け入れられ、そのサインインではMFAが要求も記録もされなかった場合にも、この表示になります。「認証の詳細」と、元の認証方法をあわせて確認します。

**問5　「多要素認証を記憶する」を14日に設定すると、MFAの回数は減るか。**

Webアプリでは減ります。Office などの先進認証クライアントでは、既定の90日より短くなるので、逆に増えます。

**問6　フェデレーション ドメインで、`federatedIdpMfaBehavior` を設定していないとどうなるか。**

`SupportsMfa` も設定していなければ、`acceptIfMfaDoneByFederatedIdp` の動作になります。IdP がMFAを行ったというクレームを信頼し、なければ Entra ID がMFAを行います。

### 関係する章

- 第36章　認証方法ポリシーと登録
- 第41章　認証強度
- 第42章　MFA済みという情報の伝わり方
- 第46章　PRTとSSO
- 第50章　条件付きアクセスの評価
- 第54章　ID Protectionとリスク
- 第64章　クロステナント アクセス設定
- 第72章　サインイン ログと監査ログ

---

## 参考資料

1. Microsoft Learn「Security defaults in Microsoft Entra ID」 https://learn.microsoft.com/entra/fundamentals/security-defaults
2. Microsoft Learn「Enable per-user Microsoft Entra multifactor authentication to secure sign-in events」 https://learn.microsoft.com/entra/identity/authentication/howto-mfa-userstates
3. Microsoft Learn「Mandatory multifactor authentication for Azure and admin portals」 https://learn.microsoft.com/entra/identity/authentication/concept-mandatory-multifactor-authentication
4. Microsoft Learn「Use the sign-in logs to review Microsoft Entra multifactor authentication events」 https://learn.microsoft.com/entra/identity/authentication/howto-mfa-reporting ／「Learn about the sign-in log activity details」 https://learn.microsoft.com/entra/identity/monitoring-health/concept-sign-in-log-activity-details
5. Microsoft Learn「Features and licenses for Microsoft Entra multifactor authentication」 https://learn.microsoft.com/entra/identity/authentication/concept-mfa-licensing
6. Microsoft Learn「Microsoft-managed Conditional Access policies」 https://learn.microsoft.com/entra/identity/conditional-access/managed-policies
7. Microsoft Learn「Risk-based access policies」 https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies ／「Tutorial: Use risk detections for user sign-ins to trigger Microsoft Entra multifactor authentication or password changes」 https://learn.microsoft.com/entra/identity/authentication/tutorial-risk-based-sspr-mfa
8. Microsoft Learn「Require multifactor authentication for elevated sign-in risk」 https://learn.microsoft.com/entra/identity/conditional-access/policy-risk-based-sign-in
9. Microsoft Q&A「"Action required: Enable multifactor authentication" -- What is the practical course of action for a tenant that has only 2 admins?」 https://learn.microsoft.com/answers/a/12219826 【要確認：公式ドキュメント本体での記載に差し替える】
10. Microsoft Learn「Require multifactor authentication for all users」 https://learn.microsoft.com/entra/identity/conditional-access/policy-all-users-mfa-strength
11. Microsoft Learn「Optional claims reference」 https://learn.microsoft.com/entra/identity-platform/optional-claims-reference ／「Access token claims reference」 https://learn.microsoft.com/entra/identity-platform/access-token-claims-reference
12. Microsoft Learn「Understanding Primary Refresh Token (PRT)」 https://learn.microsoft.com/entra/identity/devices/concept-primary-refresh-token
13. Microsoft Learn「Reauthentication prompts and session lifetime for Microsoft Entra multifactor authentication」 https://learn.microsoft.com/entra/identity/authentication/concepts-azure-multi-factor-authentication-prompts-session-lifetime
14. Microsoft Learn「Migrate from federation to cloud authentication」 https://learn.microsoft.com/entra/identity/hybrid/connect/migrate-from-federation-to-cloud-authentication ／「Best practices for securing Active Directory Federation Services」 https://learn.microsoft.com/windows-server/identity/ad-fs/deployment/best-practices-securing-ad-fs
15. Microsoft Learn「Securing cloud resources with Microsoft Entra multifactor authentication and AD FS」 https://learn.microsoft.com/entra/identity/authentication/howto-mfa-adfs
16. Microsoft Learn「Authentication and Conditional Access for External ID」 https://learn.microsoft.com/entra/external-id/authentication-conditional-access ／「Manage cross-tenant access settings for B2B collaboration」 https://learn.microsoft.com/entra/external-id/cross-tenant-access-settings-b2b-collaboration
17. Microsoft Learn「Manage device identities using the Microsoft Entra admin center」 https://learn.microsoft.com/entra/identity/devices/manage-device-identities ／「Require multifactor authentication for device registration」 https://learn.microsoft.com/entra/identity/conditional-access/policy-all-users-device-registration
18. Microsoft Learn「Combined security information registration for Microsoft Entra overview」 https://learn.microsoft.com/entra/identity/authentication/concept-registration-mfa-sspr-combined
19. Microsoft Learn「Configure Azure resource role settings in Privileged Identity Management」 https://learn.microsoft.com/entra/id-governance/privileged-identity-management/pim-resource-roles-configure-role-settings
20. Microsoft Learn「Manage per-user MFA settings in Microsoft Entra ID」 https://learn.microsoft.com/powershell/entra-powershell/how-to-manage-per-user-mfa

---

## この版で未確認のこと

- 第4部の検証は1つも実施していない。期待される内容は公式資料からの推定で、実機の結果ではない。
- 4.3 の PowerShell コマンドと Graph API のエンドポイントは、実行して確認していない。
- サインイン ログで「どの仕組みがMFAを要求したか」を直接示す項目があるかは未確認。公式資料には、必須化については要求したアプリケーションが記録されるとあるが、項目名は書かれていない。4.6 と 4.8 で確かめる。
- セキュリティ既定値群と条件付きアクセスが併用できないという記述[9]は、Microsoft Q&A の回答に基づく。公式ドキュメント本体の記載を探して差し替える。
- ID Protection の旧リスク ポリシーの廃止（2026年10月1日）が実施済みかは未確認。
- Microsoft 管理ポリシーの対象条件（どのライセンス・状態のテナントに、どのポリシーが配置されるか）は、この版では書いていない。
