# 第36章　認証方法ポリシーと登録：誰が、どの方法を、いつ登録できるのか

> **この章の状態**：ドラフト第2版（2026-12-07、図18点）。SMS・音声通話を「使えなくなる方法」として書き直した。第1〜3部は公式資料を基に書いた。第4部は検証手順のみで、実機での結果は未取得。本文中の【要確認】は実機または追加の資料で確かめる箇所、【画面】は画面を入れる箇所を示す。
>
> **対象時点**：2026年12月時点の Microsoft Entra ID。日付の入った仕様は、各節の参考資料の番号で出典を示す。

「確認コードを無効にしたのに、ユーザーがまだコードでMFAを通している」「Authenticator を使わせたいのに、登録画面に出てこない」「登録を済ませたはずの人が、また登録を求められた」。認証方法に関する問い合わせは、この形で届きます。

第35章では、何がMFAを要求するのかを整理しました。この章では、その要求を満たすための「方法」の側を扱います。どの方法を使えるかは管理者がポリシーで決め、ユーザーがそれを自分のアカウントに登録し、サインインのときにその中から1つが選ばれます。この3つは別々の場所で決まり、設定の場所も1か所ではありません。

この章の目的は、認証方法に関する設定の場所と、登録が行われる仕組みを、順を追って説明できるようになることです。個々の方法の中身（Authenticator、パスキーなど）は第37〜40章で扱います。

---

## 1. 概要

### 1.1 3つの段階に分ける

認証方法に関する疑問は、次の3つの段階に分けて考えます。

| 段階 | 決めるもの | 決める場所 |
|---|---|---|
| 許可 | どの方法を、誰に使わせるか | 認証方法ポリシー（と、旧来の2つのポリシー） |
| 登録 | ユーザーが、どの方法を自分のアカウントに持つか | 統合登録（セキュリティ情報） |
| 使用 | サインインのとき、どの方法が提示されるか | システム優先のMFA、ユーザーの既定の方法、認証強度 |

![図36-1：認証方法を3つの段階に分ける](../images/36-authentication-methods-policy-01.png)

**図36-1**　認証方法を3つの段階に分ける

段階を分けると、冒頭の問い合わせの見え方が変わります。「無効にしたのに使える」は許可の段階の問題で、原因はたいてい、別のポリシーに許可が残っていることです。「登録画面に出ない」も許可の段階で、ユーザーが方法の対象に入っていません。「また登録を求められた」は、登録は残っているのに許可が外れた状態です。

### 1.2 設定の場所の一覧

認証方法に関わる設定を、何を決める設定なのかで並べると次のようになります。

![図36-2：認証方法に関わる設定の全体図](../images/36-authentication-methods-policy-02.png)

**図36-2**　認証方法に関わる設定の全体図

| 設定 | 何を決めるか | 管理センターでの場所 |
|---|---|---|
| 認証方法ポリシー | 使える方法と対象 | Entra ID ＞ 認証方法 ＞ ポリシー |
| 旧MFAポリシー | （旧）MFAに使える方法 | 多要素認証 ＞ クラウドベースの多要素認証の追加設定 |
| 旧SSPRポリシー | （旧）パスワード リセットに使える方法 | パスワード リセット ＞ 認証方法 |
| 登録キャンペーン | より強い方法の登録を促すか | 認証方法 ＞ 登録キャンペーン |
| システム優先のMFA | 最も安全な方法を先に提示するか | 認証方法 ＞ 設定 |
| MFA登録ポリシー | 登録だけを先に求めるか | ID Protection |
| 条件付きアクセス（ユーザー操作） | 登録の操作に何を求めるか | 条件付きアクセス |

### 1.3 この章の前提：SMSと音声通話は使えなくなる

Microsoft が提供してきたSMSと音声通話は、2027年2月1日から提供終了が始まります[13]。この章は、SMSと音声通話を「これから使う方法」としては扱いません。設計の例にも、検証の題材にも使いません。

SMSと音声通話が出てくるのは、次の2つの場面だけです。

- 既存のテナントに残っている設定と登録を、棚卸しして片づける対象として（3.3、3.10、4.10）
- 提供終了そのものの説明として（3.9）

電話のプロバイダーを別に契約して使い続ける道はありますが、例外として扱います。

### 1.4 この章で扱わないこと

- 個々の方法の仕組みと設定（第37〜40章）
- 認証強度（第41章）
- 一時アクセス パスの詳細と、方法をすべて失ったときの回復（第43章）
- 外部認証方法（第44章）
- セルフサービス パスワード リセットの動作そのもの（第34章）。この章では、SSPRが認証方法の登録に関わる部分だけを扱います。

---

## 2. 基本

### 2.1 用語

| 用語 | この章での意味 |
|---|---|
| 認証方法 | ユーザーが本人であることを示す手段。パスワード、Authenticator、パスキー、SMS など |
| セキュリティ情報 | ユーザーが自分のアカウントに登録した認証方法のこと。ユーザー向けの画面での呼び方 |
| 認証方法ポリシー | 方法ごとに、有効・無効と対象を決めるテナントのポリシー |
| 旧ポリシー | 旧MFAポリシーと旧SSPRポリシーの2つ。公式資料では legacy policy |
| 統合登録 | MFAとSSPRの登録を1つにまとめた登録の仕組み。combined registration |
| 登録済み | ユーザーが方法をアカウントに持っている状態 |
| MFA対応（capable） | 登録済みで、かつその方法がポリシーで許可されている状態 |

### 2.2 認証方法ポリシー

認証方法ポリシーは、認証方法を管理するための現在の場所です[1]。方法ごとに有効・無効を切り替え、有効にする場合は対象を「すべてのユーザー」か、指定したグループから選びます。対象から外すグループも指定できます。

![図36-3：認証方法ポリシーの中身](../images/36-authentication-methods-policy-03.png)

**図36-3**　認証方法ポリシーの中身

押さえておく性質は4つあります。

1. **方法ごとに独立している。** Authenticator を全員に、パスキーを特定のグループから先に、という指定ができます。旧ポリシーではできなかったことです。
2. **対象はグループで指定する。** 個別のユーザーは指定できません[1]。
3. **方法ごとに固有の設定を持つ。** たとえば Authenticator では認証モード（任意・プッシュ・パスワードレス）や、通知にアプリ名と場所を表示するかを決めます。音声通話では、会社電話を許可するかを決めます[1]。
4. **認証とパスワード リセットの両方に効く。** 1つのポリシーで、MFAに使える方法とSSPRに使える方法の両方を管理します。ただし、方法そのものが片方にしか使えない場合は別です（2.3）。

変更には、認証ポリシー管理者（Authentication Policy Administrator）以上のロールが要ります[1]。

新しく作ったテナントでは、すべての方法が既定でオフになっています[1]。【要確認：セキュリティ既定値群が有効な新しいテナントで、ユーザーが実際に登録できる方法と、ポリシーの画面の表示の関係】

対象に含めるグループの数が多すぎると、ユーザーの登録が失敗することがあります。公式資料は、グループをまとめて数を減らすよう案内しています[1]。

### 2.3 方法ごとの用途

「認証方法」と一括りに呼んでいますが、方法によって使える場面が違います。サインインの最初に使えるもの（第1要素）、MFAの2つ目として使えるもの（第2要素）、パスワード リセットに使えるものの3つに分けて見ます[3]。

![図36-4：方法ごとの用途](../images/36-authentication-methods-policy-04.png)

**図36-4**　方法ごとの用途

図に入れていない方法を含めた一覧は次のとおりです[3]。

| 方法 | 第1要素 | 第2要素 | SSPR |
|---|---|---|---|
| パスキー（FIDO2）、Authenticator のパスキー、同期パスキー | ○ | ○ | — |
| Windows Hello for Business | ○ | ○（条件あり） | — |
| macOS のプラットフォーム資格情報 | ○ | ○ | — |
| 証明書ベースの認証 | ○ | ○ | — |
| Authenticator（パスワードレス） | ○ | — | — |
| Authenticator（プッシュ通知） | — | ○ | ○ |
| Authenticator Lite | — | ○ | — |
| ソフトウェア OATH トークン | — | ○ | ○ |
| ハードウェア OATH トークン（プレビュー） | — | ○ | ○ |
| 外部MFA | — | ○ | — |
| メール OTP | — | ゲストのサインインとSSPRのみ | ○ |
| 一時アクセス パス | ○ | ○ | — |
| QR コード | ○ | — | — |
| パスワード | ○ | — | — |
| SMS【2027年2月から提供終了】 | ○（SMS サインイン） | ○ | ○ |
| 音声通話【2027年2月から提供終了】 | — | ○ | ○ |

この表から分かることが3つあります。

- **フィッシングに強い方法は、SSPRには使えない。** パスキーや Windows Hello for Business はパスワードを使わないので、パスワードを再設定する場面には登場しません。パスワードレスへ移行したテナントでは、「パスワードを忘れた」という問い合わせそのものが別の形（方法をなくした、第43章）に変わります。
- **SMSと音声通話がなくなると、SSPRに使える方法が減る。** 残るのは Authenticator、OATH トークン、メール OTP です。SSPRを電話に頼っていたテナントは、MFAとは別にSSPRの方法も移す必要があります。
- **メール OTP はMFAの方法ではない。** メンバーのMFAには使えません。SSPRと、ゲストのサインインのための方法です。

### 2.4 旧来の2つのポリシー

認証方法ポリシーができる前は、MFAとSSPRが別々に方法の一覧を持っていました[2]。

![図36-5：旧来の2つのポリシー](../images/36-authentication-methods-policy-05.png)

**図36-5**　旧来の2つのポリシー

- **旧MFAポリシー**：第35章で扱った「ユーザーごとのMFA」のサービス設定の画面にあります。選べるのは「電話への連絡」「電話へのテキスト メッセージ」「モバイル アプリによる通知」「モバイル アプリまたはハードウェア トークンからの確認コード」の4つです[9]。
- **旧SSPRポリシー**：パスワード リセットの「認証方法」の画面にあります。選べるのは「モバイル アプリの通知」「モバイル アプリ コード」「電子メール」「携帯電話」「会社電話」「秘密の質問」の6つです[2]。

Microsoft は2023年3月に、この2つのポリシーで認証方法を管理する機能の廃止を発表しました。2025年9月30日以降、旧ポリシーでは認証方法を管理できません[2]。

ここで混同しやすい点が1つあります。廃止されたのは「旧MFAポリシーで方法を管理すること」で、ユーザーごとのMFAの「有効」「強制」という状態そのものは廃止されていません[2]。

### 2.5 統合登録

ユーザーが方法を登録する仕組みを、統合登録（combined registration）と呼びます。かつてはMFAの登録とSSPRの登録が別の画面でしたが、1つにまとめられました。認証方法ポリシーを理解して動くのは、この統合登録だけです[1]。

統合登録には2つのモードがあります[4]。

![図36-6：統合登録の2つのモード](../images/36-authentication-methods-policy-06.png)

**図36-6**　統合登録の2つのモード

**割り込みモード（interrupt mode）**は、サインインの途中でウィザードとして現れます。ユーザーには「詳細情報が必要」という画面が出て、必要な数の方法を登録するまでサインインが進みません。提示される方法は、安全なものから順に並びます[4]。

![図36-7：割り込みモードで登録が行われる流れ](../images/36-authentication-methods-policy-07.png)

**図36-7**　割り込みモードで登録が行われる流れ

**管理モード（manage mode）**は、ユーザーが自分で https://aka.ms/mysecurityinfo を開いて使います。方法の追加、削除、変更と、既定の方法の選択ができます[4]。

2つのモードには、登録できる方法の差があります[4]。

| 項目 | 割り込みモード | 管理モード |
|---|---|---|
| 一部のパスワードレスの方法（パスキーなど） | 登録できない | 登録できる |
| 予備の電話 | 登録できない | 登録できる |
| 会社電話 | ユーザーの「勤務先の電話」が設定済みのときだけ | 登録できる |
| アプリ パスワード | ユーザーごとのMFAが強制のユーザーだけ | 同左 |

ユーザーが登録できる数にも上限があります。Authenticator は5つ、ほかの認証アプリは5つ、電話は2つ、パスキーは10個です[4]。

### 2.6 登録を始めさせる仕組み

ユーザーが割り込みモードに誘導される理由は、1つではありません[4]。

![図36-8：登録を始めさせる仕組み](../images/36-authentication-methods-policy-08.png)

**図36-8**　登録を始めさせる仕組み

| 仕組み | 動作 | スキップ |
|---|---|---|
| MFAを要求するポリシー | 条件付きアクセスなどがMFAを求め、使える方法がないと登録へ進む | できない |
| ユーザーごとのMFA | 「有効」にされたユーザーが、次のサインインで登録を求められる | できない |
| MFA登録ポリシー（ID Protection） | MFAを求められる前に、登録だけを済ませさせる[15] | 14日間は先送りできる（MFAが条件になっていない場合）。その後は必須 |
| SSPRの登録の強制 | 「サインイン時に登録を要求」が有効なとき | し続けられる |
| SSPRの再確認 | 指定した日数ごとに、登録内容の確認を求める | — |
| 登録キャンペーン | MFAを終えた直後に、より強い方法の登録を促す（3.7） | 設定した回数まで |

SSPRのためだけの登録は、ユーザーがスキップし続けられます[4]。「SSPRを有効にして登録を強制したのに、登録率が上がらない」のは、この動作のためです。MFAの登録と同時に求められた場合は、スキップできません。

### 2.7 日常の監視で見る状態

日常的に見る場所は3つです。

| 見るもの | 場所 | 分かること |
|---|---|---|
| ユーザー登録の詳細 | 認証方法 ＞ ユーザー登録の詳細 | ユーザーごとの登録済みの方法、MFA対応かどうか |
| アクティビティ（登録と使用状況） | 認証方法 ＞ アクティビティ | 方法ごとの登録数と、サインインでの使用数 |
| 監査ログ | サービス「Authentication Methods」 | 誰が、いつ、どの方法を登録・削除したか[5] |

ユーザー登録の詳細には、「登録済み」と「MFA対応」が別の項目として出ます。この2つの違いは 3.10 で扱います。

---

## 3. 詳細

### 3.1 3つのポリシーはどう合わさるか

この章でいちばん大事な規則です。認証方法ポリシー、旧MFAポリシー、旧SSPRポリシーの設定は、互いに同期されません。そして、移行が完了するまでは、**どれか1つのポリシーで有効になっている方法は、ユーザーが登録して使えます**[2]。

![図36-9：3つのポリシーはどう合わさるか](../images/36-authentication-methods-policy-09.png)

**図36-9**　3つのポリシーはどう合わさるか

裏返すと、ある方法を止めるには、3つのポリシーすべてでその方法を無効にする必要があります[2]。認証方法ポリシーでソフトウェア OATH トークンを無効にしても、旧MFAポリシーの「モバイル アプリまたはハードウェア トークンからの確認コード」にチェックが残っていれば、ユーザーは認証アプリのコードでMFAを通せます。冒頭の「無効にしたのに使える」は、ほぼこの形です。

2025年9月30日以降は旧ポリシーで方法を管理できなくなりましたが、テナントの移行の状態が「移行完了」になっていなければ、旧ポリシーに残った設定は尊重され続けます。【要確認：管理できなくなったあと、旧ポリシーの画面がどう表示されるか。残った設定を外す操作ができるか】

### 3.2 移行の3つの状態

旧ポリシーをどこまで尊重するかは、認証方法ポリシーの「移行の管理」で、テナント全体の状態として切り替えます[2]。

![図36-10：移行の3つの状態](../images/36-authentication-methods-policy-10.png)

**図36-10**　移行の3つの状態

| 状態 | 認証方法ポリシーの使われ方 | 旧ポリシー |
|---|---|---|
| 移行前（Pre-migration） | 認証にだけ使われる | 尊重される |
| 移行中（Migration in Progress） | 認証とSSPRの両方に使われる | 尊重される |
| 移行完了（Migration Complete） | 認証とSSPRの両方に使われる | 無視される |

Microsoft Graph では、認証方法ポリシーの `policyMigrationState` というプロパティがこの状態を持ちます[14]。【要確認：プロパティ名】

「移行完了」の間は、秘密の質問を除いて、旧ポリシーを変更できません[2]。

「移行完了」に切り替えた瞬間に、旧ポリシーだけで有効だった方法は使えなくなります。そのため、切り替える前に、旧ポリシーで有効な方法をすべて認証方法ポリシーへ写しておく必要があります。問題が起きたときは「移行中」に戻せます[2]。

管理センターには、旧ポリシーの設定を読み取って認証方法ポリシーの案を作る、自動の移行ガイドがあります[2]。

### 3.3 旧設定と新しい方法の対応

写すときに迷うのは、名前が1対1で対応していないことです[2]。

![図36-11：旧ポリシーの設定と、認証方法ポリシーの方法の対応](../images/36-authentication-methods-policy-11.png)

**図36-11**　旧ポリシーの設定と、認証方法ポリシーの方法の対応

注意する点は3つあります。

- **電話の設定は、写さずに片づける。** 旧SSPRの「携帯電話」は、認証方法ポリシーでは「音声通話」と「SMS」の2つの方法に当たります。どちらも提供終了の対象なので、これから移行するテナントは、写すのではなく、代わりの方法（Authenticator、メール OTP）を有効にしてから外します。
- **「確認コード」は複数の方法に対応する。** 旧ポリシーの確認コードは、Authenticator のコード、他社の認証アプリ（ソフトウェア OATH トークン）、ハードウェア トークンをまとめたものでした。認証方法ポリシーでは別々の方法です。Authenticator のコードは、Authenticator の設定の「Microsoft Authenticator OTP の使用を許可する」で制御します[1]。
- **「秘密の質問」は写せない。** 認証方法ポリシーにはまだありません。使い続ける場合は、旧SSPRポリシーで有効のままにします[2]。

### 3.4 移行完了のあとも旧側に残る設定

移行を完了しても、SSPRに関する次の設定は旧SSPRポリシーの側に残ります[2]。

- リセットに必要な方法の数（1つか2つか）
- 管理者に適用されるSSPRのポリシー（管理者は常に2つの方法が必要、など）
- 秘密の質問（使う場合）

「移行完了にしたので旧画面はもう見なくてよい」とはなりません。SSPRの設計を確認するときは、認証方法ポリシーと旧SSPRの画面の両方を見ます。

### 3.5 登録の操作の前に求められる認証

登録は、それ自体が攻撃の対象になります。攻撃者がパスワードを手に入れたあと、自分の Authenticator を被害者のアカウントに登録できれば、MFAを通れるようになるからです。

Entra ID は、すでにMFAの方法を持つユーザーに対しては、セキュリティ情報を登録・変更する前に強い認証を求めます[4]。さらに2026年1月26日からは、自分で資格情報を管理する操作に対して、最後の認証から10分を超えている場合にMFAを求めるようになりました[4]。

![図36-12：登録の操作の前に求められる認証](../images/36-authentication-methods-policy-12.png)

**図36-12**　登録の操作の前に求められる認証

残る弱点は、まだ1つも方法を持たないユーザーです。このユーザーには、求めるべき「強い認証」がありません。追加の条件を置いていなければ、パスワードを知っている人が最初の方法を登録できます。入社直後のアカウントや、作成されたまま使われていないアカウントがこれに当たります。

対策は、条件付きアクセスでユーザー操作「セキュリティ情報の登録」を対象にしたポリシーを置くことです[10]。

- 条件の例：信頼できる場所からの登録だけを許可する、準拠しているデバイスを求める、MFAを求める
- MFAを求める場合、方法を持たないユーザーは満たせません。そこで、一時アクセス パス（TAP）を発行します。TAPはMFAの要件を満たすので、ユーザーはTAPでサインインして最初の方法を登録できます[10][16]
- 2026年7月6日からは、このユーザー操作が Windows Hello for Business と macOS のプラットフォーム SSO の登録にも適用されています[10]

第35章で見たとおり、リスクのあるサインインの最中には登録ができません。リスクが出る前に登録を済ませておく、というのはこの仕組みと合わせて考えます。

### 3.6 既定の方法

ユーザーは管理モードで「既定のサインイン方法」を選べます。選べるのは、Authenticator の通知またはパスワードレス、認証アプリまたはハードウェア トークンのコード、電話、テキスト メッセージです[4]。

ただし、次の 3.8 のシステム優先のMFAが有効な場合、サインインで最初に提示されるのは、ユーザーが選んだ既定の方法ではなく、システムが選んだ方法です。

### 3.7 登録キャンペーン

登録キャンペーンは、ユーザーをより強い方法へ移すための仕組みです。対話的なサインインでMFAを終えた直後に、対象の方法の登録を促す画面を出します[6]。

![図36-13：登録キャンペーンの状態による違い](../images/36-authentication-methods-policy-13.png)

**図36-13**　登録キャンペーンの状態による違い

- 対象にできる方法は、Microsoft Authenticator かパスキー（FIDO2）のどちらか一方です。同時に両方は促せません[6]。
- 状態は「有効」「Microsoft 管理」「無効」の3つです。
- 「有効」では、先送り（スヌーズ）できる日数を0〜14日で指定し、先送りの回数を制限するかを選びます。制限すると、3回のあとは登録が必須になります[6]。
- 「Microsoft 管理」では、Microsoft が決めた値で動きます。Authenticator が対象の場合は、SMSや音声通話でMFAを行っていて、プッシュ通知をまだ設定していないユーザーが促されます[6]。
- Authenticator のキャンペーンは、モバイルのブラウザーでは動きません。ゲストも対象にできます[6]。

「Microsoft 管理」という状態は、第35章の Microsoft 管理ポリシーと同じ考え方です。管理者が何も決めなければ、Microsoft の既定値が効きます。そして、その既定値は時期によって変わります[8]。3.9 の変更がその例です。

### 3.8 システム優先のMFA

システム優先のMFA（system-preferred MFA）は、ユーザーが登録している方法のうち、最も安全なものを最初に提示する仕組みです[7]。

![図36-14：システム優先のMFAが方法を選ぶ順](../images/36-authentication-methods-policy-14.png)

**図36-14**　システム優先のMFAが方法を選ぶ順

たとえば、認証アプリのコード（TOTP）と Authenticator の通知の両方を登録していて、既定の方法をコードにしているユーザーがいるとします。システム優先のMFAが有効なら、最初に出るのは Authenticator の通知です。ユーザーは「別の方法」を選んでコードに切り替えられますが、何もしなければ順位の高い方法が使われます。

細かい動作は次のとおりです[7]。

- 状態は「有効」「無効」「Microsoft 管理」の3つ。「Microsoft 管理」では第1要素と第2要素の両方に、「有効」では第2要素だけに効きます。
- 条件付きアクセスの要件（認証強度など）が優先されます。システムが選んだ方法が要件を満たさない場合、要件を満たす方法が求められます。
- フェデレーション ユーザーでは、第2要素にだけ効きます。
- NPS 拡張機能を経由するMFAには効きません。
- パスキーについては、デバイスとブラウザーで使えるかどうかを見て選びます。

「自分で選んだ方法と違うものが出る」という問い合わせは、この仕組みで説明できます。

### 3.9 SMS・音声通話の提供終了とパスキーの既定化

この章の前提（1.3）にした変更です。2026年12月の時点で、すでに第1段階が始まっています。Microsoft は、Entra ID が標準で提供してきたSMSと音声通話の配信を終了し、パスキーを既定の方法にする方針を示しています[13]。

![図36-15：Microsoft 提供のSMS・音声通話の提供終了](../images/36-authentication-methods-policy-15.png)

**図36-15**　Microsoft 提供のSMS・音声通話の提供終了

| 日付 | 起きること |
|---|---|
| 2026年9月1日 | SMSまたは音声通話が有効なユーザーに対して、パスキーが自動で有効になる。登録キャンペーンが「Microsoft 管理」に変わり、MFAのあとにパスキーの登録を促す |
| 2027年2月1日 | グローバル管理者と外部ユーザーを除くユーザーで、提供終了が始まる。SMS・音声通話しか方法を持たないユーザーは、サインイン時にパスキーの登録が必須になる |
| 2027年7月1日 | グローバル管理者と外部ユーザーでも、提供終了が始まる |

運用で押さえる点を挙げます[13]。

- **期日は一斉の切り替えではない。** 2月1日は展開の開始日で、テナントごとの適用日は示されません。
- **内部ゲストは2月の対象。** 7月の対象になる「外部ユーザー」に、内部ゲストは含まれません。
- **グローバル管理者の扱いは、ロールが有効かどうかで決まる。** PIM で資格があるだけで有効化していない人は、一般のユーザーとして2月の対象になります。
- **一時的な除外がある。** 認証方法ポリシーの `optOutSettings.passkeyDynamicMigration` を `true` にすると、2026年9月からの自動の有効化を止められます。ただし、すでに「Microsoft 管理」に変わった登録キャンペーンは元に戻りません。止めるには、キャンペーンの状態を「無効」にします。
- **提供終了そのものは除外できない。** SMS・音声通話を使い続けるには、Microsoft Security Store を通じて電話のプロバイダーを構成します。
- **SMS サインイン（第1要素）も対象。**

提供終了が届いた日にユーザーに何が起きるか、パスワード リセットの50日の猶予、NPS や独自の認証強度での落とし穴、電話のプロバイダーの仕組みは、第38章で扱います。

この変更は、この章の3つの段階のすべてに関わります。許可（パスキーが自動で有効になる）、登録（キャンペーンで促され、最後は必須になる）、使用（SMS・音声通話が使えなくなる）です。影響を見積もるには、SMS・音声通話だけを登録しているユーザーを、次の 3.10 のレポートで数えます。

### 3.10 「登録済み」と「MFA対応」

ユーザーごとの登録状況は、Microsoft Graph の `userRegistrationDetails` で取得できます[11]。このリソースには、似た名前の項目が並んでいます。

![図36-16：「登録済み」と「使える」は別の項目](../images/36-authentication-methods-policy-16.png)

**図36-16**　「登録済み」と「使える」は別の項目

| 項目 | 意味 |
|---|---|
| `isMfaRegistered` | MFAに使える方法を登録している。その方法がポリシーで許可されているかは問わない |
| `isMfaCapable` | 登録していて、かつその方法がポリシーで許可されている |
| `isSsprRegistered` | SSPRに必要な方法を登録している |
| `isSsprEnabled` | SSPRの対象になっている |
| `isSsprCapable` | 登録していて、対象にもなっている |
| `isPasswordlessCapable` | パスワードレスの方法を登録していて、許可されている |
| `methodsRegistered` | 登録している方法の一覧 |
| `systemPreferredAuthenticationMethods` | システム優先のMFAが選ぶ方法 |
| `userPreferredMethodForSecondaryAuthentication` | ユーザーが選んだ既定の方法 |

`isMfaRegistered` が true で `isMfaCapable` が false のユーザーは、「登録はあるが、その方法が許可されていない」状態です。このユーザーは、次にMFAを求められたときに、あらためて登録へ誘導されます。「登録済みなのにまた登録を求められた」は、この状態で説明できます。

方法を無効にする前の影響調査にも使えます。いま必要なのは、提供終了に向けた調査です。`methodsRegistered` がSMS・音声通話だけのユーザーを数えれば、2027年2月以降にサインインの途中でパスキーの登録を求められる人数が分かります（4.10）。

### 3.11 反映と制約

- **反映には時間がかかる。** ポリシーの変更が登録画面に反映されるまで、1〜2時間かかることがあります[5]。変更の直後に「変わらない」と判断しないようにします。
- **登録をやり直させる操作がある。** 管理者がユーザーの「多要素認証の再登録を要求する」を実行すると、次のサインインで登録し直しになります[5]。
- **統合登録だけがポリシーを理解する。** 古い登録の経路は、認証方法ポリシーを見ません[1]。

### 3.12 時期による違い

![図36-17：認証方法の管理と登録に関する主な変更](../images/36-authentication-methods-policy-17.png)

**図36-17**　認証方法の管理と登録に関する主な変更

古い記事や手順書を読むときは、いつの時点の動作かを確かめます。とくに「MFAの方法は、ユーザーごとのMFAのサービス設定で選ぶ」と書かれた手順は、2025年9月30日より前の内容です。

---

## 4. 実機で確かめる

この部の内容は、検証の手順です。**この版では、実機での結果をまだ取得していません。** 期待される内容は公式資料からの推定です。検証は自社の検証用テナントで行い、顧客のテナントでは行いません。

### 4.1 状態を変える操作と戻し方

| 操作 | 影響 | 戻し方 |
|---|---|---|
| 方法の有効・無効、対象の変更 | 対象ユーザーが登録・使用できる方法が変わる | 元の設定に戻す。変更前に 4.3 の出力を保存する |
| 移行の状態の変更 | 旧ポリシーだけで有効な方法が使えなくなる | 「移行中」に戻す |
| 登録キャンペーンの有効化 | 対象ユーザーに登録を促す画面が出る | 「無効」に戻す |
| テスト ユーザーの方法の登録・削除 | そのユーザーだけ | ユーザーを削除する |

検証用のグループを作り、方法の対象はそのグループだけにします。「すべてのユーザー」の設定は変えません。

### 4.2 準備

- 検証用テナント（Entra ID P1 以上。登録状況のレポートに必要）
- テスト ユーザー3名（A：方法なし、B：他社の認証アプリのコード（ソフトウェア OATH トークン）だけ登録、C：認証アプリのコードと Authenticator の通知を登録）
- 検証にSMSと音声通話は使わない（1.3）
- 検証用のセキュリティ グループ1つ（A〜Cを入れる）
- 認証ポリシー管理者以上のロールを持つ管理者
- Microsoft Graph PowerShell

### 4.3 確認1：ポリシーの現状を取り出す

目的は、変更の前の状態を保存することと、移行の状態を確かめることです。

```powershell
# 【要確認：未実行】
Connect-MgGraph -Scopes "Policy.Read.All"

# ポリシー全体（移行の状態、登録キャンペーン、システム優先の設定を含む）
$policy = Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy"
$policy.policyMigrationState
$policy.registrationEnforcement | ConvertTo-Json -Depth 10
$policy.systemCredentialPreferences | ConvertTo-Json -Depth 10

# 方法ごとの状態と対象
$policy.authenticationMethodConfigurations | ForEach-Object {
  [pscustomobject]@{ Id = $_.id; State = $_.state; Targets = ($_.includeTargets | ConvertTo-Json -Compress) }
}

# 変更前の状態を保存する
$policy | ConvertTo-Json -Depth 20 | Out-File .\authMethodsPolicy-before.json
```

確かめること：

- `policyMigrationState` の値（`preMigration`、`migrationInProgress`、`migrationComplete` のどれか）【要確認：新しく作ったテナントの既定値】
- 旧MFAポリシーと旧SSPRポリシーの画面で、どの方法が有効と表示されているか【画面】
- 2025年9月30日以降、旧ポリシーの画面で設定を変更できるか【要確認】

### 4.4 確認2：どれか1つで有効なら使えることを確かめる

移行の状態が「移行前」または「移行中」のテナントで行います。

1. 認証方法ポリシーでソフトウェア OATH トークンを無効にする。旧MFAポリシーでは「モバイル アプリまたはハードウェア トークンからの確認コード」を有効のままにする。
2. 1〜2時間おく。
3. ユーザーB（認証アプリのコードだけ登録）で、MFAを求められるアプリにサインインする。

期待される結果：コードでMFAを完了できる[2]。

4. 移行の状態を「移行完了」にする（または旧MFAポリシーでも無効にする）。
5. 同じサインインを行う。

期待される結果：コードが使えず、登録を求められる。【要確認：実際の画面とエラー】【画面】

「移行完了」のテナントしか用意できない場合は、手順4〜5だけを行い、旧ポリシーの設定が無視されることを確かめます。

### 4.5 確認3：対象外のユーザーには登録画面に出ないことを確かめる

1. Microsoft Authenticator の対象を、検証用グループだけにする。
2. グループに入っていない別のテスト ユーザーで、https://aka.ms/mysecurityinfo を開く。
3. 「サインイン方法の追加」で表示される方法を記録する。【画面】
4. ユーザーAをグループに入れ、同じ画面を見る。【画面】

確かめること：対象外のユーザーの一覧に Authenticator が出ないこと。反映までの時間。

### 4.6 確認4：「登録済み」と「MFA対応」の差を見る

```powershell
# 【要確認：未実行】
Connect-MgGraph -Scopes "AuditLog.Read.All"

Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
  Where-Object { $_.UserPrincipalName -like "test*" } |
  Select-Object UserPrincipalName, IsMfaRegistered, IsMfaCapable, IsSsprCapable,
    @{n='Methods';e={$_.MethodsRegistered -join ','}},
    UserPreferredMethodForSecondaryAuthentication,
    @{n='SystemPreferred';e={$_.SystemPreferredAuthenticationMethods -join ','}}
```

1. ソフトウェア OATH トークンが許可されている状態で実行し、ユーザーBの値を記録する。
2. ソフトウェア OATH トークンをすべてのポリシーで無効にし、時間をおいて再度実行する。

期待される結果：ユーザーBの `IsMfaRegistered` は true のまま、`IsMfaCapable` が false に変わる[11]。【要確認：レポートへの反映にかかる時間】

Entra PowerShell では `Get-EntraAuthenticationMethodUserRegistrationDetailReport` でも取得できます。無効化されたアカウントは取得できません[12]。

### 4.7 確認5：システム優先のMFAで提示される方法を確かめる

1. ユーザーC（認証アプリのコードと Authenticator の通知を登録）で、既定の方法を「認証アプリのコード」にする。
2. システム優先のMFAを「無効」にして、MFAを求められるアプリにサインインする。最初に出る方法を記録する。【画面】
3. システム優先のMFAを「有効」にし（対象は検証用グループ）、同じサインインを行う。【画面】

期待される結果：手順2ではコードの入力、手順3では Authenticator の通知が最初に出る[7]。4.6 のコマンドで `SystemPreferred` の値も確かめます。

### 4.8 確認6：登録キャンペーンの表示と先送りを確かめる

1. 登録キャンペーンを「有効」にする。対象の方法は Microsoft Authenticator、先送りできる日数は0日、先送りの回数の制限を有効、対象は検証用グループ。
2. ユーザーB（認証アプリのコードだけ登録）で、PCのブラウザーから対話的にサインインし、コードでMFAを完了する。
3. 表示される画面を記録する。【画面】
4. 「今はしない」を選ぶ。これを繰り返し、何回目で先送りできなくなるかを記録する。

期待される結果：3回先送りしたあと、4回目で登録が必須になる[6]。【要確認：他社の認証アプリのコードだけを持つユーザーが、Authenticator のキャンペーンの対象になるか】

### 4.9 確認7：登録の監査ログを見る

1. ユーザーAに一時アクセス パスを発行し、TAPでサインインして Authenticator を登録する。
2. 監査ログを、サービス「Authentication Methods」で絞り込む。【画面】

確かめること：

- 登録、削除、既定の方法の変更が、それぞれどの活動名で記録されるか【要確認：活動名】
- 管理者が行った操作（TAPの発行、再登録の要求）と、ユーザーが行った操作が、どう区別されるか

### 4.10 確認8：SMS・音声通話だけのユーザーを数える

提供終了に向けた棚卸しです。検証用テナントでコマンドを確かめてから、本番のテナントでは読み取りだけを行います。

```powershell
# 【要確認：未実行。methodsRegistered に入る値の名前も未確認】
$phone = 'mobilePhone','alternateMobilePhone','officePhone'
Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
  Where-Object { $_.MethodsRegistered.Count -gt 0 -and -not ($_.MethodsRegistered | Where-Object { $_ -notin $phone }) } |
  Select-Object UserPrincipalName, UserType, IsAdmin, @{n='Methods';e={$_.MethodsRegistered -join ','}}
```

確かめること：

- 電話だけを登録しているユーザーの数と、その内訳（メンバー、ゲスト、管理者）
- 2026年9月以降、このユーザーにパスキーの登録を促す画面が出ているか【画面】
- 認証方法ポリシーでパスキーが自動で有効になっているか（4.3 の出力で確かめる）

### 4.11 障害の調べ方

![図36-18：症状から設定をたどる](../images/36-authentication-methods-policy-18.png)

**図36-18**　症状から設定をたどる

調べる順は、この章の3つの段階のとおりです。

1. **許可**：その方法は、どのポリシーで有効か。ユーザーは対象に入っているか。移行の状態は何か。
2. **登録**：ユーザーは何を登録しているか（`methodsRegistered`）。それは許可されているか（`isMfaCapable`）。
3. **使用**：最初に提示される方法を決めているのは何か（システム優先、既定の方法、認証強度）。

---

## まとめ

### 振り返りの問いと答え

**問1　認証方法ポリシーでソフトウェア OATH トークンを無効にしたのに、ユーザーが認証アプリのコードでMFAを通しています。なぜですか。**

旧MFAポリシーまたは旧SSPRポリシーで確認コードが有効のままで、移行の状態が「移行完了」になっていないためです。移行が完了するまでは、どれか1つのポリシーで有効な方法は使えます。

**問2　移行の状態を「移行完了」にする前に、何を確かめますか。**

旧ポリシーだけで有効になっている方法がないかを確かめます。残っていると、切り替えた時点でその方法が使えなくなります。秘密の質問、リセットに必要な方法の数、管理者向けのSSPRポリシーは、完了後も旧SSPRの側に残ります。

**問3　登録画面に Authenticator が出ないユーザーがいます。最初に何を見ますか。**

認証方法ポリシーで、そのユーザーが Authenticator の対象グループに入っているか、除外グループに入っていないかを見ます。変更の直後なら、反映の時間（1〜2時間）も考えます。

**問4　`isMfaRegistered` が true で `isMfaCapable` が false のユーザーは、どういう状態ですか。**

MFAに使える方法を登録しているが、その方法がポリシーで許可されていない状態です。次にMFAを求められると、登録へ誘導されます。

**問5　方法を1つも持たないユーザーの登録を、どう守りますか。**

ユーザー操作「セキュリティ情報の登録」を対象にした条件付きアクセスを置き、最初の登録には一時アクセス パスを使わせます。TAPはMFAの要件を満たします。

**問6　ユーザーが既定の方法を認証アプリのコードにしているのに、Authenticator の通知が先に出ます。なぜですか。**

システム優先のMFAが有効で、登録済みの方法のうち順位の高い Authenticator が選ばれているためです。

**問7　2027年2月1日に向けて、何を数えておきますか。**

SMSまたは音声通話しか登録していないユーザーの数です。グローバル管理者（ロールが有効な間）と外部ユーザーは7月1日、それ以外は内部ゲストを含めて2月1日が対象です。

### 関係する章

- 第34章　セルフサービス パスワード リセット
- 第35章　MFAの全体像
- 第37章　Microsoft Authenticator
- 第38章　OATH トークンと電話
- 第39章　パスキーとFIDO2
- 第41章　認証強度
- 第43章　一時アクセス パスと回復
- 第44章　外部認証方法
- 第50章　条件付きアクセスの評価
- 第72章　サインイン ログと監査ログ

---

## 参考資料

1. Microsoft Learn「Manage authentication methods for Microsoft Entra ID」 https://learn.microsoft.com/entra/identity/authentication/concept-authentication-methods-manage
2. Microsoft Learn「How to migrate MFA and SSPR policy settings to the Authentication methods policy for Microsoft Entra ID」 https://learn.microsoft.com/entra/identity/authentication/how-to-authentication-methods-manage
3. Microsoft Learn「What authentication and verification methods are available in Microsoft Entra ID?」 https://learn.microsoft.com/entra/identity/authentication/concept-authentication-methods ／「Microsoft Entra authentication overview」 https://learn.microsoft.com/entra/identity/authentication/overview-authentication
4. Microsoft Learn「Combined security information registration for Microsoft Entra overview」 https://learn.microsoft.com/entra/identity/authentication/concept-registration-mfa-sspr-combined
5. Microsoft Learn「Troubleshooting combined security information registration」 https://learn.microsoft.com/entra/identity/authentication/howto-registration-mfa-sspr-combined-troubleshoot
6. Microsoft Learn「Run a registration campaign to set up a passkey or Microsoft Authenticator」 https://learn.microsoft.com/entra/identity/authentication/how-to-mfa-registration-campaign
7. Microsoft Learn「System-preferred multifactor authentication - Authentication methods policy」 https://learn.microsoft.com/entra/identity/authentication/concept-system-preferred-authentication
8. Microsoft Learn「Protecting authentication methods in Microsoft Entra ID」 https://learn.microsoft.com/entra/identity/authentication/concept-authentication-default-enablement
9. Microsoft Learn「Configure Microsoft Entra multifactor authentication settings」 https://learn.microsoft.com/entra/identity/authentication/howto-mfa-mfasettings
10. Microsoft Learn「Require multifactor authentication for security info registration」 https://learn.microsoft.com/entra/identity/conditional-access/policy-all-users-security-info-registration
11. Microsoft Learn「userRegistrationDetails resource type」 https://learn.microsoft.com/graph/api/resources/userregistrationdetails
12. Microsoft Learn「Get-EntraAuthenticationMethodUserRegistrationDetailReport」 https://learn.microsoft.com/powershell/module/microsoft.entra.reports/get-entraauthenticationmethoduserregistrationdetailreport
13. Microsoft Learn「Passkeys by default and retirement of Microsoft-provided SMS and voice authentication」 https://learn.microsoft.com/entra/identity/authentication/concept-sms-voice-retirement ／「Frequently asked questions about SMS and voice retirement」 https://learn.microsoft.com/entra/identity/authentication/concept-sms-voice-retirement-faq ／「What happens when Microsoft-provided SMS and voice retire」 https://learn.microsoft.com/entra/identity/authentication/concept-sms-voice-retirement-experience
14. Microsoft Learn「authenticationMethodsPolicy resource type」 https://learn.microsoft.com/graph/api/resources/authenticationmethodspolicy 【要確認：URL とプロパティ名を実際のページで照合する】
15. Microsoft Learn「How To: Configure the Microsoft Entra multifactor authentication registration policy」 https://learn.microsoft.com/entra/id-protection/howto-identity-protection-configure-mfa-policy
16. Microsoft Learn「Configure Temporary Access Pass to register passwordless authentication methods」 https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass 【要確認：URL】

---

## この版で未確認のこと

- 第4部の検証は1つも実施していない。期待される内容は公式資料からの推定で、実機の結果ではない。
- 4.3 と 4.6 の PowerShell コマンド、Graph のプロパティ名は、実行して確認していない。`registrationEnforcement` と `systemCredentialPreferences` は公式資料で名前を確認した。`policyMigrationState` は名前も未確認。
- 参考資料の 14 と 16 は、URL を実際のページで照合していない。
- 2025年9月30日以降、旧MFAポリシーと旧SSPRポリシーの画面がどう表示され、残った設定を外せるのかは未確認。3.1 と 4.3 で確かめる。
- 新しく作ったテナントの移行の状態の既定値と、セキュリティ既定値群が有効なテナントでの認証方法ポリシーの効き方は未確認。
- ハードウェア OATH トークン（プレビュー）の登録（管理者による割り当てと、ユーザー自身による有効化）は、この版では書いていない。第38章で扱う。
- 監査ログの活動名は書いていない。4.9 で確かめる。
- 図36-4 と 2.3 の表の「Windows Hello for Business の第2要素（条件あり）」の条件の中身は、この版では書いていない。第40章で扱う。
