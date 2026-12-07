# 第37章　Microsoft Authenticator：1つのアプリに入っている4つの資格情報

> **この章の状態**：ドラフト第1版（2026-12-07、図17点）。第1〜3部は公式資料を基に書いた。第4部は検証手順のみで、実機での結果は未取得。本文中の【要確認】は実機または追加の資料で確かめる箇所、【画面】は画面を入れる箇所を示す。
>
> **対象時点**：2026年12月時点の Microsoft Entra ID と Microsoft Authenticator。日付の入った仕様は、各節の参考資料の番号で出典を示す。

「Authenticator は全員に入れてあります」。この一言では、そのテナントの認証の強さは分かりません。Authenticator という1つのアプリの中には、性質の違う資格情報が4つ入っているからです。パスワードのあとに通知を承認する人と、パスキーでサインインする人では、同じアプリを使っていても、フィッシングに対する強さがまったく違います。

問い合わせも、この違いから生まれます。「Authenticator があるのに、フィッシングに強いMFAの要件を満たせない」「VPN だけ、番号ではなくコードを求められる」「通知が来ない」「機種変更したらサインインできなくなった」。どれも、アプリの中で何が登録されていて、それがどう動くのかを知らないと答えられません。

第36章で見たとおり、Microsoft 提供のSMSと音声通話は2027年2月から提供終了が始まります。その代替として、Authenticator はこれまで以上に中心的な方法になります。この章では、Authenticator の中身を分解し、それぞれの資格情報の仕組みと制約を整理します。

---

## 1. 概要

### 1.1 1つのアプリ、4つの資格情報、2つの役割

Authenticator が提供する認証方法は4つあります[1]。

| 資格情報 | 内容 | 公式資料での呼び方 |
|---|---|---|
| プッシュ通知 | パスワードのあとに、通知で承認する | MFA via notifications、Authenticator push |
| 確認コード | アプリに表示される6桁のコードを入力する | OATH verification code、TOTP |
| 電話によるサインイン | パスワードを使わず、通知でサインインする | passwordless phone sign-in（PSI） |
| パスキー | デバイスに固定された FIDO2 の資格情報でサインインする | passkey in Microsoft Authenticator |

このほかに、Authenticator は認証方法ではない役割を2つ持っています。モバイル アプリ間のシングル サインオンを仲介する**認証ブローカー**と、スマートフォンを Entra ID に登録する**デバイスの登録**です[13]。

![図37-1：Authenticator という1つのアプリの中身](../images/37-microsoft-authenticator-01.png)

**図37-1**　Authenticator という1つのアプリの中身

4つの資格情報は、別々に登録され、別々に許可されます。あるユーザーがアプリを入れていても、登録しているのはプッシュ通知だけかもしれません。「Authenticator を導入済み」という報告を受けたら、どの資格情報の話なのかを確かめます。

### 1.2 4つの資格情報の違い

![図37-2：4つの資格情報の違い](../images/37-microsoft-authenticator-02.png)

**図37-2**　4つの資格情報の違い

設計で効いてくる違いは3つです。

- **フィッシングに強いのはパスキーだけ。** プッシュ通知と電話によるサインインは、どちらも「通知を承認する」という操作に頼ります。偽のサインイン画面に誘導されたユーザーが、自分で番号を入力して承認すれば、攻撃は成立します。電話によるサインインはパスワードを使いませんが、フィッシングに強い方法としては扱われません[19]。
- **通信がなくても動くのは確認コードだけ。** コードはアプリの中で計算されるので、圏外でも使えます。通知が届かないときの代わりになります。
- **パスワード リセットに使えるのは、プッシュ通知と確認コードだけ。** 第36章で見たとおり、パスワードを使わない方法はリセットには登場しません。

### 1.3 SMS・音声通話の代替としての位置づけ

SMSと音声通話の提供終了に関する公式資料は、パスキーを使えない場面の代わりとして、Authenticator のプッシュ通知、電話によるサインイン、確認コードを挙げています[18]。パスキーは、ブラウザーや端末の組み合わせによっては使えないことがあるためです。

同じ資料に、見落としやすい注意があります。**アプリを入れただけでは足りず、ユーザーが登録と設定を終えている必要がある**、という点です[18]。配布と登録は別の作業です。

### 1.4 この章で扱わないこと

- パスキーと FIDO2 の一般的な仕組み、パスキー プロファイルの設計（第39章）
- OATH トークンの仕組みと、他社の認証アプリ・ハードウェア トークン（第38章）
- 認証強度の定義（第41章）
- 方法をすべて失ったときの回復の手順（第43章）
- モバイルでの PRT とブローカーの詳細（第46章、第49章）

---

## 2. 基本

### 2.1 用語

| 用語 | この章での意味 |
|---|---|
| 番号の一致 | サインイン画面の番号を、アプリに入力させる仕組み。number matching |
| 追加のコンテキスト | 通知に表示する、アプリケーション名と地理的な場所。additional context |
| 認証モード | 認証方法ポリシーでの、Authenticator の使わせ方。任意・プッシュ・パスワードレス |
| デバイス バインド | 資格情報が、作られたデバイスから出ないこと。device-bound |
| 構成証明 | パスキーを作ったのが正規のアプリ・ハードウェアであることを確かめる仕組み。attestation |
| ブローカー | モバイル OS の上で、アプリに代わって認証を仲介するアプリ |
| Authenticator Lite | Outlook モバイルの中で動く、Authenticator の簡易版 |

### 2.2 プッシュ通知と番号の一致

プッシュ通知は、パスワードを入力したあとの第2要素です。サインイン画面に番号が表示され、ユーザーはその番号を Authenticator に入力して承認します[2]。

![図37-3：プッシュ通知と番号の一致の流れ](../images/37-microsoft-authenticator-03.png)

**図37-3**　プッシュ通知と番号の一致の流れ

番号の一致が導入される前は、通知に「承認」と「拒否」のボタンがあるだけでした。攻撃者は、盗んだパスワードで何度もサインインを試み、通知を大量に送って、ユーザーがうっかり承認するのを待つことができました。MFA疲労攻撃と呼ばれる手口です。

番号の一致は、この手口を成り立たなくします。番号はサインイン画面にしか表示されないので、画面を見ていない人は正しい番号を入力できません。

押さえておく性質は次のとおりです[2]。

- すべての Authenticator のプッシュ通知で有効です。管理者もユーザーも無効にできません。
- MFAのほか、パスワード リセット、統合登録でのアプリの設定でも求められます。
- 旧MFAポリシーで通知が有効になっているだけのユーザーにも適用されます。
- 番号の一致に対応していない古いバージョンのアプリでは、認証そのものが失敗します。
- 番号の一致が防ぐのは「離れた場所からの通知の押し付け」です。偽の画面に誘導されたユーザーが、表示された番号を自分で入力する場合は防げません。

### 2.3 通知を守る仕組み

番号の一致のほかに、管理者が有効にできる保護が3つあります。

![図37-4：通知を守る4つの仕組み](../images/37-microsoft-authenticator-04.png)

**図37-4**　通知を守る4つの仕組み

**追加のコンテキスト**は、通知にアプリケーション名と、サインイン元の場所を表示します[3]。ユーザーは「いま自分が開こうとしているアプリか」「自分がいる場所か」を見て判断できます。場所は IP アドレスからの推定です。

- アプリケーション名と場所は、別々に有効・無効を決められます。
- 対象にできるグループは、機能ごとに1つだけです。
- Authenticator の対象になっているユーザーにだけ表示されます。
- NPS 拡張機能と AD FS では使えません。

**疑わしいアクティビティの報告**は、身に覚えのない通知をユーザーが報告できるようにします（3.4）[8]。

注意するのは既定の状態です。この3つは、どれも既定が「Microsoft 管理」で、その実際の値は「無効」です[11]。**何も設定していないテナントでは、通知にアプリ名も場所も表示されず、報告の機能も働いていません。**

### 2.4 確認コード

Authenticator は、OATH TOTP という標準に沿って、30秒ごとに変わるコードを生成します[1][21]。

- 登録のときに Entra ID が秘密の値（シード）を作り、アプリに渡します。以後は、シードと時刻からコードを計算するだけなので、通信は要りません。
- プッシュ通知を設定すると、コードも自動で使えるようになります。通信がないときの代わりの方法を、ユーザーが別に登録する必要はありません[21]。
- 認証方法ポリシーでは、Authenticator の設定の「Microsoft Authenticator OTP の使用を許可する」で制御します。他社の認証アプリのコードは、別の方法（ソフトウェア OATH トークン）です（第36章）。
- 1人のユーザーが持てる認証アプリとハードウェア トークンは、合わせて5つまでです[1]。
- 証明書ベースの認証の第2要素としては使えません[1]。

### 2.5 電話によるサインイン

電話によるサインイン（passwordless phone sign-in）は、パスワードを入力せずに、Authenticator の通知でサインインする方法です[4]。ユーザー名を入力すると、パスワードの欄の代わりに番号が表示されます。ユーザーはアプリに番号を入力し、生体認証か PIN で確定します。

![図37-5：プッシュ通知と、電話によるサインインの違い](../images/37-microsoft-authenticator-05.png)

**図37-5**　プッシュ通知と、電話によるサインインの違い

仕組みとしては、デバイスに結び付いた鍵を使う認証です。公式資料は、Windows Hello for Business と似た技術だと説明しています[4]。そのため、スマートフォンが Entra ID にデバイスとして登録されている必要があります。

![図37-6：電話によるサインインが使えるようになるまで](../images/37-microsoft-authenticator-06.png)

**図37-6**　電話によるサインインが使えるようになるまで

登録には2つの道があります[4]。

- **セキュリティ情報から**：まず Authenticator を登録し、そのあとアプリの中で「電話によるサインインを設定」を選びます。統合登録から Authenticator を登録できるのは、認証モードが「任意」か「プッシュ」のときだけです。
- **アプリから直接**：一時アクセス パスでアプリにサインインし、そのまま電話によるサインインを設定します。パスワードを一度も持たせずに始められます。

ポリシーで禁止されているユーザーは、アプリの中で有効にできません[4]。

### 2.6 Authenticator のパスキー

Authenticator は、パスキーの保管場所（パスキー プロバイダー）にもなります[1]。作られるパスキーはデバイス バインドで、作ったスマートフォンから出ません。iOS 17 以降、Android 14 以降が必要です[5]。

パスキーは、次の3つの場面で使えます[6]。

| 場面 | 動作 |
|---|---|
| 同じスマートフォンのブラウザー | OS のダイアログでパスキーを選び、生体認証か PIN で確定する |
| 同じスマートフォンの Microsoft のアプリ | Authenticator を通じて、アプリにそのままサインインする |
| 別の端末（PC など） | PC の画面の QR コードをスマートフォンで読み取る。Bluetooth と通信が両方の端末で必要 |

登録の経路は3つあります[6]。

![図37-7：Authenticator にパスキーを登録する3つの経路](../images/37-microsoft-authenticator-07.png)

**図37-7**　Authenticator にパスキーを登録する3つの経路

公式資料が勧めるのは、Authenticator から登録する経路です。アプリでアカウントにサインインすると、ポリシーに応じて、パスキー、電話によるサインイン、プッシュ通知がまとめて設定されます[6]。すでにアカウントがアプリに入っていても、パスキーは別に作る必要があります。

パスキーを使うには、OS の設定で Authenticator をパスキー プロバイダーとして有効にする操作が要ります[6]。ユーザーがつまずきやすい箇所です。

### 2.7 ポリシーでの設定

認証方法ポリシーの Microsoft Authenticator には、次の設定があります。

![図37-8：Authenticator の設定と、Microsoft 管理の実際の値](../images/37-microsoft-authenticator-08.png)

**図37-8**　Authenticator の設定と、Microsoft 管理の実際の値

**認証モード**は、対象のグループごとに決めます[4]。

| 認証モード | プッシュ通知 | 電話によるサインイン |
|---|---|---|
| 任意（Any） | 使える | 使える |
| プッシュ（Push） | 使える | 使えない |
| パスワードレス（Passwordless） | 使えない | 使える |

既定は「任意」です。パスキーは Authenticator の設定ではなく、「パスキー（FIDO2）」の方法とパスキー プロファイルで制御します[5]。Authenticator のパスキーだけを許可したい場合は、プロファイルで Authenticator の AAGUID（iOS 用と Android 用の2つ）を指定します。

「Microsoft 管理」の実際の値は、設定によって違います[11]。Authenticator Lite は有効、アプリ名と場所の表示は無効です。この値は Microsoft が変えることがあるので、意図した状態にしたいなら、明示的に「有効」か「無効」を選びます。

### 2.8 日常の監視で見る状態

| 見るもの | 場所 | 分かること |
|---|---|---|
| ユーザー登録の詳細 | 認証方法 ＞ ユーザー登録の詳細 | プッシュ通知、電話によるサインイン、パスキーのどれを登録しているか |
| ユーザーの認証方法 | ユーザー ＞ 認証方法 | 登録されている端末の名前、アプリのバージョン |
| サインイン ログ | 「認証の詳細」タブ | 実際に使われた方法 |
| リスク検出 | ID Protection | ユーザーによる報告（3.4） |

登録状況では、プッシュ通知と電話によるサインインは別の方法として表示されます。「Microsoft Authenticator - MFA プッシュ」だけの人は、電話によるサインインを有効にしていません[4]。

---

## 3. 詳細

### 3.1 スマートフォンの中に作られるもの

資格情報ごとに、登録のときに作られるものが違います。

![図37-9：スマートフォンの中に作られるもの](../images/37-microsoft-authenticator-09.png)

**図37-9**　スマートフォンの中に作られるもの

- **通知による認証（プッシュ通知、電話によるサインイン）**：アカウントはデバイスに結び付けられ、鍵のペアで保護されます。秘密鍵は、iOS では Secure Enclave、Android では Keystore という、ハードウェアで保護された領域に置かれます[19]。
- **確認コード**：Entra ID と共有する秘密の値（シード）が保存されます[21]。
- **パスキー**：FIDO2 の秘密鍵が、iOS では Secure Enclave に、Android ではセキュア エレメント（なければ TEE）に作られます。Android では、どちらのハードウェアもない端末にはパスキーを登録できません。構成証明を無効にしていても同じです[7]。
- **デバイスの登録**：Entra ID のデバイス オブジェクトに対応する証明書が作られます[13]。

この違いが、機種変更のときの動作（3.10）と、フィッシングへの強さの違いを決めています。通知による認証は、鍵がデバイスにあっても、「誰のサインイン画面に対する承認か」を鍵が確かめません。パスキーは、登録したドメインに対してしか応答しないので、偽のサイトでは使えません。

### 3.2 番号の一致が使えない経路

番号の一致は、サインイン画面に番号を表示できることが前提です。それができない経路では、動作が変わります[2]。

![図37-10：番号の一致が使えない経路](../images/37-microsoft-authenticator-10.png)

**図37-10**　番号の一致が使えない経路

**NPS 拡張機能**は、VPN などの RADIUS 認証にMFAを足すための仕組みです。RADIUS の画面には番号を出せません。そこで、バージョン 1.2.2216.1 以降の NPS 拡張機能は、番号の一致の代わりに確認コードの入力を求めます[12]。

- ユーザーが確認コード（TOTP）を登録している場合は、コードの入力になります。
- 登録していない場合は、従来の「承認／拒否」の通知のままです。
- VPN やリモート デスクトップ ゲートウェイがコードの入力に対応していない場合、コードを登録しているユーザーはサインインに失敗します。このときは、NPS サーバーのレジストリ `HKLM\SOFTWARE\Microsoft\AzureMfa` に `OVERRIDE_NUMBER_MATCHING_WITH_OTP = FALSE` を設定して、「承認／拒否」に戻します[12]。

「承認／拒否」に戻すと、その経路はMFA疲労攻撃に対して弱いままになります。VPN の経路だけが、テナントの中で最も弱い認証になる、ということが起こります。

**AD FS アダプター**は、対応する更新プログラムを適用した Windows Server で番号の一致を使えます。未適用のサーバーでは「承認／拒否」のままです[2]。

**スマートウォッチ**では承認できません。iOS 版の Authenticator には、2023年1月から Apple Watch 用のアプリがありません[2]。

### 3.3 通知が出ないのは、故障とは限らない

「通知が来ない」という問い合わせには、アプリや端末の不具合ではないものが含まれます。

![図37-11：通知が出ないのは、故障とは限らない](../images/37-microsoft-authenticator-11.png)

**図37-11**　通知が出ないのは、故障とは限らない

- **異常と判定されたサインインでは、通知を出しません。** 2023年8月からの動作です。見慣れない場所からのサインインなどが該当します。ユーザーは、Authenticator を開いて画面を更新すると、要求を表示して承認できます[1]。攻撃者が出した要求を、通知で目立たせないための仕様です。
- **応答していない要求が残っていると、電話によるサインインが選べません。** パスワードの入力だけが表示されます。アプリを開いて、残っている要求に応答すると直ります[4]。
- **中国国内の Android 端末には、通知が届きません。** Google のサービスが使えないためです。iOS には届きます[1]。
- **UPN を変更したあとは、通知が届かないことがあります。** アプリには古い UPN のアカウントが残ります。確認コードを使うか、アプリで通知を確認します[13]。

どの場合も、確認コードが代わりになります。

### 3.4 疑わしいアクティビティの報告

「疑わしいアクティビティの報告」を有効にすると、ユーザーは身に覚えのない通知を拒否するときに、それを報告できます[8]。

![図37-12：身に覚えのない通知を報告したときの流れ](../images/37-microsoft-authenticator-12.png)

**図37-12**　身に覚えのない通知を報告したときの流れ

報告されると、次のことが起こります[8][9]。

- そのユーザーのユーザー リスクが「高」になります。
- リスク検出に、種類「User Reported Suspicious Activity」（`userReportedSuspiciousActivity`）として記録されます。
- サインイン ログでは、ユーザーに拒否されたサインインとして記録されます。監査ログにも記録されます。

身に覚えのない通知が届いたということは、パスワードがすでに攻撃者に知られている可能性が高い、ということです。そのため、対処はパスワードの変更になります。

| ライセンス | できること |
|---|---|
| P2 | ユーザー リスクを条件にした条件付きアクセスで、自動的にブロックするか、パスワードの変更を求める |
| P1 | リスク検出のレポートとログを見て、管理者が手動で対処する。Graph で自動化もできる |

注意点が2つあります。

- 既定の「Microsoft 管理」では、この機能は無効です[11]。使うには、管理者が明示的に有効にします。
- パスワードレスの認証（電話によるサインイン）で報告しても、ユーザーは高リスクになりません[8]。

この機能は、旧来の「不正アクセスのアラート」「ユーザーのブロック／ブロック解除」「通知」を置き換えたものです。旧来の機能は2025年3月1日に廃止されました[8]。

### 3.5 電話によるサインインの条件と制約

- **デバイスは、サインインするテナントごとに登録が要る。** 複数のテナントのアカウントを使う場合、それぞれのテナントにデバイスを登録します[4]。
- **1台の端末で、複数のアカウントを有効にできる。** iOS でも Android でも可能です。同じテナントのアカウントでも、別のテナントのアカウントでも構いません。ただし、ゲスト アカウントは、複数アカウントでの利用の対象外です[4]。
- **フェデレーションのテナントでは、サインインの入口が変わる。** ユーザーがパスワードレスの資格情報を有効にすると、Entra ID はそのユーザーを `login_hint` でフェデレーション先へ自動的に送らなくなります。ユーザーは Entra ID の画面でパスワードレスの認証を求められます。「パスワードを使用する」を選べば、従来どおり進めます[4]。
- **フィッシングに強い方法ではない。** フィッシングに強いMFAを求める認証強度は満たせません[19]。NIST の分類では「多要素の帯域外（out-of-band）認証器」に当たります[22]。
- **旧来の `AuthenticatorAppSignInPolicy` は使えない。** 認証方法ポリシーで制御します[4]。

### 3.6 Authenticator のパスキーの条件と制約

**デバイス バインドで、同期されない。** Authenticator のパスキーは、新しい端末へ復元も同期もできません[7]。iCloud キーチェーンや Google パスワード マネージャーの「同期パスキー」とは別のものです（第39章）。

**構成証明は、Apple と Google のサービスに頼る。** パスキー プロファイルで構成証明を強制すると、Entra ID は登録のときに、正規の Authenticator がパスキーを作ったことを確かめます[5]。

| OS | 使われる仕組み |
|---|---|
| iOS | App Attest サービス |
| Android | Play Integrity API と、キーの構成証明（ハードウェアで保護されていることの確認） |

このため、制約が2つ生まれます[5]。

- Apple や Google のサービスが止まっている間は、構成証明が必要な登録ができません。
- 構成証明を強制していると、クロスデバイスの登録（別の端末から QR コードで登録する経路）は使えません。登録できるのは、Authenticator の中で作る経路だけです。

**別の端末で使うには、Bluetooth とネットワークの条件がある。** クロスデバイスの認証と登録には、両方の端末で Bluetooth と通信が必要です。組織のネットワークから、Android では `cable.ua5v.com`、iOS では `cable.auth.com` などへの接続を許可します[5]。Bluetooth を制限している組織向けに、パスキー対応の FIDO2 認証器とのペアリングだけを許可する設定があります[5]。

**「孤立したパスキー」に注意する。** Entra ID 側の登録を消しても、端末側のパスキーは残ります。逆に、登録に失敗したのに、端末側にだけパスキーが作られることもあります。この状態でサインインや再登録に失敗する場合は、端末側のパスキーを削除してからやり直します[6]。

### 3.7 Authenticator Lite

Authenticator Lite は、Outlook モバイルの中で動く、Authenticator の簡易版です。ユーザーは Outlook の中で通知を承認するか、確認コードを取り出せます[10]。

![図37-13：Authenticator と Authenticator Lite](../images/37-microsoft-authenticator-13.png)

**図37-13**　Authenticator と Authenticator Lite

- **既定で有効。** 「Microsoft 管理」の実際の値は「有効」です。旧MFAポリシーの「モバイル アプリによる通知」にも含まれます[10]。使わせたくない場合は、Authenticator の設定の「コンパニオン アプリケーションの Microsoft Authenticator」を無効にします。
- **登録は Outlook モバイルの中だけ。** セキュリティ情報からは登録できません。同じ端末に Authenticator がある場合は、登録を促されません[10]。
- **通知の内容は固定。** 番号の一致は常に有効、アプリ名と場所は常に非表示です。Authenticator の設定には従いません[10]。
- **できないこと。** 電話によるサインイン、パスキー、ブローカー、パスワード リセットの通知[10]。
- **対象外。** オンプレミスのユーザー アカウント、MFA サーバーが動いている組織、共有デバイス モードの Outlook[10]。

登録状況では「Microsoft Authenticator（Outlook 内）」と表示されます。サインイン ログでは、使われたアプリが Authenticator か Outlook かを区別できます[10]。

認証強度との関係には注意が要ります。Authenticator Lite だけを登録しているユーザーが、Authenticator のプッシュ通知を指定した認証強度を満たせなかった、という報告があります。【要確認：Microsoft Q&A の回答に基づく情報。公式ドキュメントの記載と、実機での動作を確かめる】

### 3.8 認証以外の役割：ブローカー、デバイスの登録、場所の共有

Authenticator は、MFAのためだけのアプリではありません[13]。

![図37-14：認証以外の役割：ブローカーとデバイスの登録](../images/37-microsoft-authenticator-14.png)

**図37-14**　認証以外の役割：ブローカーとデバイスの登録

**認証ブローカー**として、Authenticator は次の3つを行います[13]。

- シングル サインオン：ユーザーはアプリごとにサインインしなくて済みます。
- デバイスの識別：デバイスの登録のときに作られた証明書を使い、デバイスを条件にした条件付きアクセスを成り立たせます。
- アプリケーションの確認：ブローカーを呼び出したアプリが正しいものかを、リダイレクト URL で確かめます。

iOS では Authenticator がブローカーです。Android では、Authenticator かポータル サイト アプリがブローカーになります[14]。条件付きアクセスの「アプリ保護ポリシーを要求する」は、デバイスが Entra ID に登録されていることを前提にしており、そのためにブローカー アプリが要ります[14]。

**場所の共有**も Authenticator の役割です。条件付きアクセスで GPS に基づく場所を条件にすると、Authenticator がユーザーに場所の共有を求めます[15]。

- 端末の位置情報を偽装していると、Authenticator は認証を拒否します。
- 電話によるサインインだけを使う構成では、GPS の場所は使えません。プッシュ通知も有効である必要があります。
- ユーザーには、1時間ごとに場所の確認が出ることがあります。

これらの役割があるので、「MFAを別の方法に移したから Authenticator は消してよい」とは限りません。消す前に、ブローカーとして使われていないかを確かめます。

### 3.9 脱獄・root 化した端末の検出

2026年2月から、Authenticator は、脱獄（jailbreak）または root 化された端末を検出するようになりました。警告から始まり、ブロックへ進む段階的な導入で、2026年6月に一般提供になっています[16]。

- 該当する端末では、職場または学校アカウントを Authenticator に追加することも、使うこともできません。
- 管理者による設定はありません。既定で有効で、無効にもできません。
- 個人の Microsoft アカウントと、他社のアカウントには適用されません。

【要確認：該当する端末に登録済みだった資格情報が、Entra ID 側でどう表示されるか。2025年10月の告知には「消去される」とある】

### 3.10 機種変更

Authenticator の資格情報は、デバイスに固定されています。新しい端末へ、そのまま移すことはできません。

![図37-15：機種変更のときに引き継がれるもの](../images/37-microsoft-authenticator-15.png)

**図37-15**　機種変更のときに引き継がれるもの

新しい端末で登録するには、既存の方法でのMFAが要ります（第36章 3.5）。旧端末が手元にあるうちに、新端末を登録します。旧端末を先に初期化したり下取りに出したりすると、ユーザーは自分では登録できなくなり、管理者による一時アクセス パスの発行が必要になります（第43章）。

登録し直すものは、資格情報ごとに別です。プッシュ通知、電話によるサインイン（デバイスの登録を含む）、パスキーを、それぞれ設定します。旧端末の登録は、セキュリティ情報から削除します。電話によるサインインを使っていた場合は、Entra ID に旧端末のデバイス オブジェクトも残ります。

【要確認：Authenticator のバックアップと復元の機能で、職場または学校アカウントについて何が復元され、何が再登録になるか。この版では書いていない】

### 3.11 FIPS 140

米国政府機関などの要件に関わる点です。iOS 版は 6.6.8 以降、Android 版は 6.2409.6094 以降で、Entra ID に対するすべての認証（パスキー、プッシュ通知、電話によるサインイン、確認コード）が FIPS 140 に準拠した暗号を使います[1]。

### 3.12 時期による違い

![図37-16：Authenticator に関する主な変更](../images/37-microsoft-authenticator-16.png)

**図37-16**　Authenticator に関する主な変更

古い手順書に「通知が来たら承認を押す」「不正アクセスのアラートを設定する」と書かれていたら、それぞれ2023年5月より前、2025年3月より前の内容です。

---

## 4. 実機で確かめる

この部の内容は、検証の手順です。**この版では、実機での結果をまだ取得していません。** 期待される内容は公式資料からの推定です。検証は自社の検証用テナントで行い、顧客のテナントでは行いません。検証にSMSと音声通話は使いません（第36章 1.3）。

### 4.1 状態を変える操作と戻し方

| 操作 | 影響 | 戻し方 |
|---|---|---|
| Authenticator の認証モード、機能の設定の変更 | 対象のユーザーの通知の表示と、使える資格情報が変わる | 4.3 で保存した設定に戻す |
| 疑わしいアクティビティの報告の有効化 | 対象のユーザーが報告できるようになる | 「無効」に戻す |
| テスト ユーザーでの報告 | そのユーザーのリスクが「高」になる | リスクを無視（dismiss）する。テスト ユーザーに限る |
| 電話によるサインインの有効化 | デバイス オブジェクトが増える | アプリで無効にし、デバイスを削除する |

対象は検証用グループに限ります。

### 4.2 準備

- 検証用テナント（リスク ポリシーまで確かめる場合は P2）
- テスト ユーザー2名と、検証用のセキュリティ グループ
- iOS 17 以降または Android 14 以降のスマートフォン（脱獄・root 化していないもの）
- PC（Windows 11 23H2 以降が望ましい。クロスデバイスの認証を確かめるため）
- 認証ポリシー管理者以上のロールを持つ管理者

### 4.3 確認1：ポリシーの現状を取り出す

```powershell
# 【要確認：未実行】
Connect-MgGraph -Scopes "Policy.Read.All"

$ma = Invoke-MgGraphRequest -Method GET -Uri `
  "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy/authenticationMethodConfigurations/MicrosoftAuthenticator"

$ma.state
$ma.includeTargets | ConvertTo-Json -Depth 5      # 対象と認証モード
$ma.featureSettings | ConvertTo-Json -Depth 10    # アプリ名、場所、コンパニオン アプリ

$ma | ConvertTo-Json -Depth 20 | Out-File .\authenticator-before.json
```

確かめること：

- `featureSettings` の `displayAppInformationRequiredState` と `displayLocationInformationRequiredState` の状態が `default` か[3]
- コンパニオン アプリ（Authenticator Lite）の状態【要確認：プロパティ名】
- 認証モードがどの値で返るか（`any`、`push` など）

設定を変更するときは、取得した内容の必要な箇所だけを書き換えて、全体を PATCH します。一部だけを送ると、ほかの設定を上書きすることがあります[3]。

### 4.4 確認2：ユーザーが登録している資格情報を取り出す

```powershell
# 【要確認：未実行】
Connect-MgGraph -Scopes "UserAuthenticationMethod.Read.All"
$upn = "test1@<検証用ドメイン>"

# Authenticator の登録（端末名、アプリのバージョン）
Get-MgUserAuthenticationMicrosoftAuthenticatorMethod -UserId $upn |
  Select-Object Id, DisplayName, PhoneAppVersion, DeviceTag, CreatedDateTime

# 登録されているすべての方法の種類
Get-MgUserAuthenticationMethod -UserId $upn |
  ForEach-Object { $_.AdditionalProperties['@odata.type'] }
```

確かめること：

- プッシュ通知だけを登録した状態と、電話によるサインインを有効にした状態で、返る内容がどう変わるか。公式資料では、`createdDateTime` と `device` の関連は、電話によるサインインに登録していないと null になる[17]
- パスキーを登録したとき、どの種類として返るか（`fido2AuthenticationMethod` として返り、AAGUID が Authenticator のものになるはず）【要確認】
- Authenticator Lite の登録を区別できるか（ベータ版の `clientAppName` が `outlookMobile` になるはず）【要確認】

### 4.5 確認3：通知にアプリ名と場所を表示する

1. 何も設定していない状態で、テスト ユーザーがMFAを求められるアプリにサインインする。通知の画面を記録する。【画面】
2. Authenticator の設定で、アプリケーション名と地理的な場所の表示を「有効」にする（対象は検証用グループ）。
3. 時間をおいて、同じサインインを行う。通知の画面を記録する。【画面】

確かめること：表示されるアプリ名が、サインイン ログのアプリケーション名と一致するか。場所がどの粒度（国、都道府県、市）で表示されるか。VPN 経由のときに場所がどう表示されるか。

### 4.6 確認4：電話によるサインインでデバイスが登録されることを確かめる

1. テスト ユーザーに Authenticator を登録する（プッシュ通知のみ）。Entra 管理センターの「デバイス」に、スマートフォンがないことを確かめる。
2. アプリでアカウントを開き、「電話によるサインインを設定」を行う。
3. 「デバイス」にスマートフォンが増えたことを確かめる。結合の種類を記録する。【画面】
4. 4.4 のコマンドをもう一度実行し、差を見る。
5. PC のブラウザーでユーザー名を入力し、パスワードの欄が出ないことを確かめる。【画面】

期待される結果：手順3で、デバイスが「Microsoft Entra 登録済み」として現れる。【要確認】

### 4.7 確認5：疑わしいアクティビティの報告

1. 「疑わしいアクティビティの報告」を「有効」にする（対象は検証用グループ）。
2. 別の端末（別のブラウザー）から、テスト ユーザーのパスワードでサインインを始める。
3. スマートフォンに届いた通知で、拒否を選び、報告する。【画面】
4. ID Protection のリスク検出と、危険なユーザーを確かめる。【画面】

```powershell
# 【要確認：未実行】
Connect-MgGraph -Scopes "IdentityRiskEvent.Read.All"
Get-MgRiskDetection -Filter "riskEventType eq 'userReportedSuspiciousActivity'" |
  Select-Object UserPrincipalName, RiskLevel, DetectedDateTime, Source
```

確かめること：報告からリスクの反映までにかかる時間。サインイン ログの「認証の詳細」での表示。電話によるサインインの通知で報告したときに、リスクが上がらないこと[8]。

検証のあと、テスト ユーザーのリスクを無視（dismiss）して戻します。

### 4.8 確認6：Authenticator にパスキーを登録する

前提として、「パスキー（FIDO2）」の方法を検証用グループに有効にし、パスキー プロファイルを用意します（第39章）。

1. 構成証明を強制しないプロファイルで、Authenticator からパスキーを登録する。【画面】
2. 4.4 のコマンドで、登録されたパスキーの AAGUID を確かめる。iOS なら `90a3ccdf-635c-4729-a248-9b709135078f`、Android なら `de1e552d-db1d-4423-a619-566b625cdc84` のはず[5]。
3. PC のブラウザーで、QR コードを使ったクロスデバイスの認証を行う。Bluetooth をオフにすると失敗することを確かめる。
4. 構成証明を強制するプロファイルに変え、WebAuthn の流れ（クロスデバイス）での登録が失敗することを確かめる。【画面】

### 4.9 確認7：サインイン ログで、使われた資格情報を見分ける

プッシュ通知、確認コード、電話によるサインイン、パスキーのそれぞれでサインインし、サインイン ログの「認証の詳細」を見比べます。【画面】

確かめること：

- 認証方法の名前が、4つでどう表示されるか
- トークンの `amr` の値（第35章 3.2）が、それぞれでどうなるか
- 認証強度「フィッシングに強いMFA」を求めるポリシーを置いたとき、パスキー以外の3つがどのエラーで止まるか

### 4.10 障害の調べ方

![図37-17：症状から原因をたどる](../images/37-microsoft-authenticator-17.png)

**図37-17**　症状から原因をたどる

最初の問いは「4つのうち、どの資格情報の話か」です。ユーザーが「Authenticator が使えない」と言ったとき、通知が来ないのか、パスワードなしのサインインが選べないのか、パスキーが使えないのかで、見る場所がまったく違います。

---

## まとめ

### 振り返りの問いと答え

**問1　Authenticator を全員が登録しているのに、フィッシングに強いMFAを求めるポリシーで止まる人がいます。なぜですか。**

登録しているのがプッシュ通知や電話によるサインインだけだからです。フィッシングに強いMFAを満たせるのは、4つの資格情報のうちパスキーだけです。

**問2　番号の一致は、何を防ぎ、何を防げませんか。**

離れた場所の攻撃者が通知を送りつけて、ユーザーにうっかり承認させる攻撃を防ぎます。偽のサインイン画面に誘導されたユーザーが、表示された番号を自分で入力する場合は防げません。

**問3　VPN でだけ、番号ではなく6桁のコードを求められます。なぜですか。**

NPS 拡張機能は番号を画面に出せないので、確認コードを登録しているユーザーにはコードの入力を求めます。登録していないユーザーは「承認／拒否」のままです。

**問4　何も設定していないテナントで、通知にアプリ名と場所は表示されますか。**

表示されません。既定の「Microsoft 管理」の実際の値は「無効」です。疑わしいアクティビティの報告も同じく無効です。

**問5　プッシュ通知と電話によるサインインは、登録の前提がどう違いますか。**

電話によるサインインは、スマートフォンが Entra ID にデバイスとして登録されている必要があります。アプリの中で有効にする操作も別に要ります。

**問6　構成証明を強制すると、パスキーの登録で何ができなくなりますか。**

別の端末から QR コードで登録する、クロスデバイスの登録ができなくなります。Authenticator の中で作る経路だけが使えます。

**問7　通知が来ないとユーザーが言っています。故障以外に何を考えますか。**

異常と判定されたサインインでは通知を出さない仕様があります。アプリを開いて更新すると要求が表示されます。通信がない場合は、確認コードを使います。

**問8　MFAをパスキーに移したので、Authenticator をアンインストールさせてよいですか。**

確かめてからにします。Authenticator のパスキーはアプリの中にあります。また、iOS ではブローカーとして、アプリ保護ポリシーやシングル サインオンに使われています。

### 関係する章

- 第35章　MFAの全体像
- 第36章　認証方法ポリシーと登録
- 第38章　OATH・SMS・音声通話
- 第39章　パスキーとFIDO2
- 第41章　認証強度
- 第43章　一時アクセス パスと回復
- 第46章　PRTとSSO
- 第54章　ID Protectionとリスク
- 第72章　サインイン ログと監査ログ

---

## 参考資料

1. Microsoft Learn「Authentication methods in Microsoft Entra ID - Microsoft Authenticator app」 https://learn.microsoft.com/entra/identity/authentication/concept-authentication-authenticator-app
2. Microsoft Learn「How number matching works in MFA push notifications for Authenticator」 https://learn.microsoft.com/entra/identity/authentication/how-to-mfa-number-match
3. Microsoft Learn「Use additional context in Authenticator notifications」 https://learn.microsoft.com/entra/identity/authentication/how-to-mfa-additional-context
4. Microsoft Learn「Enable passwordless sign-in with Authenticator」 https://learn.microsoft.com/entra/identity/authentication/howto-authentication-passwordless-phone
5. Microsoft Learn「Enable passkeys in Authenticator」 https://learn.microsoft.com/entra/identity/authentication/how-to-enable-authenticator-passkey
6. Microsoft Learn「Register passkeys in Authenticator on Android and iOS devices」 https://learn.microsoft.com/entra/identity/authentication/how-to-register-passkey-authenticator ／「Sign in with passkeys in Authenticator for Android and iOS devices」 https://learn.microsoft.com/entra/identity/authentication/how-to-sign-in-passkey-authenticator
7. Microsoft Learn「Frequently asked questions about passkeys」 https://learn.microsoft.com/entra/identity/authentication/passkey-faq
8. Microsoft Learn「Configure Microsoft Entra multifactor authentication settings」（Report suspicious activity） https://learn.microsoft.com/entra/identity/authentication/howto-mfa-mfasettings
9. Microsoft Learn「What are risk detections?」 https://learn.microsoft.com/entra/id-protection/concept-identity-protection-risks
10. Microsoft Learn「Enable Authenticator Lite for Outlook mobile」 https://learn.microsoft.com/entra/identity/authentication/how-to-mfa-authenticator-lite
11. Microsoft Learn「Protecting authentication methods in Microsoft Entra ID」 https://learn.microsoft.com/entra/identity/authentication/concept-authentication-default-enablement
12. Microsoft Learn「Integrate your existing Network Policy Server (NPS) infrastructure with Microsoft Entra multifactor authentication」 https://learn.microsoft.com/entra/identity/authentication/howto-mfa-nps-extension ／「Integrate your VPN infrastructure with Microsoft Entra multifactor authentication by using the Network Policy Server extension for Azure」 https://learn.microsoft.com/entra/identity/authentication/howto-mfa-nps-extension-vpn
13. Microsoft Learn「Plan and troubleshoot UserPrincipalName changes in Microsoft Entra ID」 https://learn.microsoft.com/entra/identity/hybrid/connect/howto-troubleshoot-upn-changes
14. Microsoft Learn「Conditional Access: Grant」 https://learn.microsoft.com/entra/identity/conditional-access/concept-conditional-access-grant ／「Use app-based Conditional Access policies with Intune」 https://learn.microsoft.com/intune/device-security/conditional-access-integration/app-based-policies
15. Microsoft Learn「Conditional Access: Network assignment」 https://learn.microsoft.com/entra/identity/conditional-access/concept-assignment-network
16. Microsoft Learn「Microsoft Entra releases and announcements」 https://learn.microsoft.com/entra/fundamentals/whats-new ／「Archive for Microsoft Entra releases and announcements」 https://learn.microsoft.com/entra/fundamentals/whats-new-archive
17. Microsoft Learn「microsoftAuthenticatorAuthenticationMethod resource type」 https://learn.microsoft.com/graph/api/resources/microsoftauthenticatorauthenticationmethod
18. Microsoft Learn「What happens when Microsoft-provided SMS and voice retire」 https://learn.microsoft.com/entra/identity/authentication/concept-sms-voice-retirement-experience
19. Microsoft Learn「Passwordless authentication with Microsoft Intune」 https://learn.microsoft.com/intune/solutions/passwordless ／「Microsoft Authenticator」 https://learn.microsoft.com/windows/security/identity-protection/microsoft-authenticator
20. Microsoft Learn「Recover user authentication methods using Microsoft Entra Backup and Recovery」 https://learn.microsoft.com/entra/backup/recover-user-secrets
21. Microsoft Learn「Authentication methods in Microsoft Entra ID - OATH tokens」 https://learn.microsoft.com/entra/identity/authentication/concept-authentication-oath-tokens
22. Microsoft Learn「NIST authenticator assurance level 1 with Microsoft Entra ID」 https://learn.microsoft.com/entra/standards/nist-authenticator-assurance-level-1

---

## この版で未確認のこと

- 第4部の検証は1つも実施していない。期待される内容は公式資料からの推定で、実機の結果ではない。
- 4.3、4.4、4.7 の PowerShell コマンドは、実行して確認していない。コンパニオン アプリの設定のプロパティ名も未確認。
- 図37-3 の番号の桁数（2桁）は、公式資料の画面例に基づく。仕様として明記された記述は確認していない。
- Authenticator Lite と認証強度の関係（3.7）は、Microsoft Q&A の回答に基づく。公式ドキュメントでの記載と、実機での動作は未確認。
- 脱獄・root 化の検出（3.9）で、登録済みの資格情報が Entra ID 側でどう扱われるかは未確認。
- Authenticator のバックアップと復元の機能は、この版では扱っていない。参考資料[20]の Microsoft Entra Backup and Recovery（テナント側の復元）との関係も書いていない。
- プッシュ通知の鍵の保管場所（3.1）は、Windows のセキュリティに関する資料[19]の記述に基づく。資格情報ごとの鍵の作られ方を詳しく説明した公式資料は見つけていない。
- 電話によるサインインで登録されるデバイスの結合の種類（4.6）は未確認。
- 参考資料の 17 は、URL を実際のページと照合していない（検索結果のものを短くした）。
