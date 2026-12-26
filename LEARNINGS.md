# Project Learnings（許認可の窓口 / kensetsu-kyoka-portal）

## 1. URL設計・データ構成
- **本番**：`https://kyoninka-madoguchi.com/`（ブランド `許認可の窓口`）。仮ドメイン `kensetsu-kyoka-navi.com` と旧ルート `/prefectures/` は廃止済みで、戻してはいけない。
- **トップ `/`**：3タブ（建設業許可 30秒診断／産廃許可 複数県試算／都道府県窓口を探す）。
- **無料ツール**：`/tools/sanpai-cost/`（産廃 複数県シミュレーター）、`/tools/gyoshu-checker/`（29業種 国家資格チェッカー）。
- **都道府県DB（`/kensetsu/{pref_slug}/`）**：`src/data/prefectures.json`（47枠・45都道府県公開＋岩手・高知の2県 draft）＋ `src/data/sponsors.json`（地域スポンサー枠）。産廃の県別DBは将来 `/sanpai/{pref_slug}/` に置く。
- **専門ガイド（`/guides/{slug}/`・4本）**：`kensetsu-cost` / `kensetsu-requirements` / `kensetsu-documents` / `sanpai-cost`。
- **信頼性・リード基盤**：`/about/`, `/contact/`, `/privacy/`, Pages Functions（`functions/api/contact.ts`, `functions/api/log-sim.ts`）＋ D1 `kyoninka-madoguchi-db`（`db/schema.sql`）。

## 2. 県データの公開条件（`src/lib/prefectures.ts`）
- `status === 'published'` に加え、`fee_new`・`electronic_apply`・`department`・`official_url` の4項目が非空かつ `要確認` / `公式HPに明記なし` を含まないレコードだけがビルド出力される。
- 手引きPDF・申請様式は再配布せず、公式URLへ直リンクする。
- 受付時間など必須4項目以外が公式HPで確認できない場合は、`hours` に「公式HPに明記なし（…）」と一次確認結果のまま記載して公開してよい（岐阜・福島、第3弾の徳島・香川・佐賀・大分・宮崎・沖縄など）。推測で埋めない。
- `isConfirmed` は「公式HPに明記なし」の文字列でしか弾かないため、「手引きに明記なし」のように表現が違うと通過してしまう（岩手の `electronic_apply`）。公開可否は文字列ゲートに頼らず `status` で明示的に管理する。
- 第3弾以降の一次DBは `electronic_apply`・`department`・`apply_method` が句点で終わる文章型になっている（例：「JCIP対応。ログインにはGビズIDが必要。」）。`/kensetsu/[pref_slug].astro` は `trimEnd` で句点を落としてから接続し、`対応` で始まらない値は FAQ・ルート1に県別の対応範囲として表示する（沖縄は新規がJCIP対象外のため、一律の「オンラインで新規…提出できます」を出さない）。
- 県庁サイトはURL体系ごと移転することが多い（2026-12-07時点で公開18都府県中9都道府県・24欄が404またはホスト名解決失敗）。年度ごとのPDF直リンクではなく、現行資料をたどれるHTML案内ページを登録し、四半期に一度は外部URLを全件GETで点検する。
- 愛知県 `pref.aichi.jp` はアクセス制御（Incapsula）で手元から403・本文なし200になることがある。リンク切れ判定は別地点からの明示GETとタイトル取得で行う。
- 県の建設業担当が独自ドメインで運営するサイトもある（例：茨城県 `kennsetugyou-ibaraki.jp`。フッターに「茨城県土木部監理課 建設業担当」と明記）。運営主体をページ上で確認してから一次URLとして採用する。

## 3. UI・CSS実装ルール
- **ヒーロー帯はバッジ＋H1のみ**：ファーストビューで即ツールが見える高さを確保する。
- **埋め込みツールはコンテナクエリで2カラム切替**：`container-type: inline-size`＋`@container (min-width: 760px)`。記事内（約580〜600px）は縦1カラム。
- **サイドバーボタンの色上書き防止**：`.acard a:not(.action):not(.cta-btn)` を使い、`.action.primary` の白文字を守る。
- **404ページ**：`src/pages/404.astro` は `Layout` に `noindex={true}` を渡す（`noindex` のときは canonical を出力しない）。`astro.config.mjs` の sitemap `filter` で `/404` を除外し、`check-build.mjs` は `/404.html` を公開ルート突合から外して別途検証する。Cloudflare Pages はルートに `404.html` があると未存在URLに HTTP 404 を返す（無いと SPA 扱いで200の soft 404 になる）。
- **ハウスルール監査の落とし穴**：`check-seo-health.mjs` の「同一文末3連続」は `<article>` 内の `<p>` を順に見るため、埋め込みツールの文言や記事末CTAの `<p>` も連続判定に含まれる。記事データだけでなくテンプレート側の固定文も語尾を確認する。期間は `カ月`・箇所は `カ所`、①〜③などの環境依存文字はボタン文言でも使わない。
- **強調記法の出力先**：ガイドの `summary` はトップのカードにも流用されるため、カード・一覧・title・description・FAQ質問・callout見出しでは `stripInlineMarkup` を通す。
- **共通インライン強調**：`src/lib/inline-markup.ts` の `renderInlineMarkup`（HTMLエスケープ後に `==`/`!!`/`**` だけをタグ化）を `set:html` で使い、JSON-LD・meta には `stripInlineMarkup` を通す。`scripts/check-build.mjs` が本文・JSON-LD・metaの未展開記法0件と内部用語0件をアサートする。
- **2026-12 UI刷新（design-system.md 2026-12準拠）**：青みグレーを全廃し、`global.css` のトークン（`--bg` / `--surface-card` / `--surface-sunken` / `--line-control` / `--r-sm|md|lg` / `--card-pad` / `--section-gap`）経由で各 scoped style を書く。hex の直書きや `5/6/9/10/14/16px` の角丸を新たに足さない。表は外枠・縦罫線なし（ヘッダー塗り＋横線）、カード内の入れ子は `#EFEFEF` 塗りのみ、枠線は入力部品・アウトラインボタン・フォーカスだけに残す。
- **重複見出しの扱い**：トップのタブ内 PermitSimulator（`variant="top"`）とツールページの GyoshuChecker は、H1・タブ名と同じ h2 を視覚的に隠して読み上げ専用にしている（見出し構造は残す）。
- **タップ領域の落とし穴**：パンくず（14px×行高1.8≒25px）とサイドバー目次リンクは44px未満になりやすい。`.crumbs a` と `.acard a` は `min-height: 44px` の flex にしてある。Playwright 監査ではハニーポット（`.hp-field`）を除外する。
- **ローカル実測**：`npm.cmd run preview -- --port 4392 --host 127.0.0.1` を PowerShell `Start-Process` で起動し、`finally` で `taskkill /T /F` する。`localhost` は ::1 に解決されて繋がらないことがあるので 127.0.0.1 を使う。Playwright はリポジトリ外（kaisou-navi の node_modules）を `createRequire` で読む。
- **Bash の落とし穴**：ダブルクォートで囲んだ `node -e "..."` の中にバッククォートを含む Markdown を書くと、コマンド置換として実行されてしまう。ドキュメント追記は Edit ツールかシングルクォートの heredoc で行う。

## 4. 運用・デプロイ
- Cloudflare Pages `kyoninka-madoguchi` は GitHub と Git 連携しており、`main` への push で自動デプロイされる。`*.pages.dev` は `public/_headers` で `noindex`。
- 本リポジトリは **Astro `^5.17.1` / Tailwind CSS `^4.1.18`**（後続の別ジャンル案件は Astro `^7` 系）。API差異に注意。
- 正本パスは `C:\Users\Aoto\.gemini\antigravity\scratch\kensetsu-kyoka-portal`。
- ローカル `main` が `origin/main` から分岐したまま放置されると本番設定（ブランド・ドメイン・ルート・D1）を巻き戻す事故になりやすい。作業前に必ず `git fetch` して `origin/main` を基準にする（2026-12-07 に一度発生し、統合で解消）。

## 5. SEO・CTR改善
- **県ページ title（2026-12-16）**：GSC で7〜8位の県（滋賀・長野・熊本・茨城・群馬など）は、1位の県庁（.lg.jp）と見出しが似ていてクリックを取られていた。title を「{県}の建設業許可の費用・要件診断｜報酬込み総額試算と窓口・電子申請」に変え、県庁ページに無い「行政書士報酬込みの総額試算・要件診断」を前半に置いた。description も冒頭で報酬＋法定手数料（新規・更新の金額は一次DBの値から生成）の30秒試算を伝える。title で約束した試算ツールは答えカードの直下へ移した。効果は2〜4週後に GSC の CTR で確認する。
- H1 は title より短い「{県}の建設業許可の費用・要件診断と申請窓口」にして、モバイルのファーストビューを圧迫しないようにした。
- 免責・確認の注記（最新の手引きで確認を、など）は県ページ末尾の `.pref-source` 1か所に集約した。ルート2・FAQ では繰り返さない。
- 運営法人 `合同会社Finora`（https://www.finora.jp/）は `src/lib/site.ts` の `SITE.operator` と `operatorOrganization` で一元管理する。about の運営会社行、WebSite JSON-LD の publisher、ガイド Article の publisher（sameAs）で使う。

## 6. 2026-12-26 Phase 1（脱テンプレ・横断比較ハブ）
- **県ページの重複**：旧版は45県で7つのH2のうち「3つの申請ルート」「取得する4ステップ」など一般論が全県同文で、県名を伏せると全県共通の文が本文の30.4%を占めていた。一般論は要件・書類ガイドへの1文リンクに集約し、窓口・JCIP・郵送、申請区分別の総額早見表、ローカル運用、産廃窓口を一次DBから描画したことで15.2%まで下がった（平均本文 2,071→2,501字）。測り方は「<main> のテキストを句点で分割→県名を伏せる→45県すべてに出る文の文字数比率」。
- **構造化フィールド**：`routing_type`・`submission_routing`・`mail_policy`・`reservation`・`reservation_note`・`jcip_scope`・`copies_rule`・`sanpai` は既存の一次DBと research-master の確認記録の記述だけから起こした（`scripts/data/enrich-phase1.mjs`）。明記がない県は欄自体を作らず、ページは値がある欄だけ描画する。郵送の可否が書かれていない県は `unstated`（表示は「郵送の記載なし」）にし、推測で可・不可に振り分けない。
- **Phase 2 の受け口**：`standard_processing_days`・`payment_methods`・`stamp_status`・`stamp_abolished_date`（YYYY-MM-DD）・`fulltime_confirm_docs`・`local_unique_rules`（文字列か配列）と `deep_sources`（`{label,url}`）・`deep_verified_date` を JSON に足すだけで、県ページの「ローカル運用と注意点」に行が増える（`buildLocalRuleRows`）。
- **総額早見表**：法定手数料は県DBの `fee_new` / `fee_renew` から、報酬・実費は無料診断ツールと費用ガイドと同じレンジを `buildCostRows` で一元管理している。ツールやガイドの相場を変えるときは `src/lib/prefectures.ts` も同時に直す。産廃の81,000円は確認済みの県だけ県の値、他県は政令の標準額である旨を `.pref-source` に書く。
- **GビズIDの発行期間**：公式FAQ（https://gbiz-id.go.jp/top/faq/faq.html、2026-12-26確認）は「書類郵送は書類到着後最大1か月以内」「マイナンバーカードのオンライン申請は最短即日」。旧ガイドの「2〜3週間」は公式と合わないため修正した。
- **ハブのルート**：`src/pages/kensetsu/hikaku-jcip.astro` は静的ルートなので `[pref_slug].astro` より優先される。新しい静的ルートを足したら `scripts/check-build.mjs` の `expected` にも追加する。
- **タップ領域**：表のセル内に単独で置く電話・リンクは行高だけでは19〜20pxになる。`td a` に `display:inline-flex; min-height:44px` を付ける（県ページの窓口表・about の運営者表）。文中のインラインリンクは WCAG 2.5.8 の例外として Playwright 監査で別集計にしている。
- **CRLF の落とし穴**：リポジトリ内の多くのファイルは CRLF。Node で文字列置換するときは `
` を `
` に正規化してから照合し、書き戻すときに元へ戻す。

## 7. 2026-12-26 Phase 2（手数料ハブ・12都府県の詳細・実務ガイド10本）
- **収入証紙の47都道府県調査**：`research-master/kyoninka/dec26_stamps_and_12prefs.json` の `stamp_survey` を `scripts/data/enrich-phase2.mjs` で `prefectures.json` に統合した。`stamp_status` は `abolished`（21）／`scheduled`（12）／`active`（14）の列挙で、`stamp_abolished_date` は公式案内の表記どおりの文章（日付型ではない）。draft の岩手・高知も比較ハブ用に値を持つが、県ページは出さず、ハブでは県名をテキストにして公式案内リンクだけ張る。
- **調査メモは読者に出さない**：一次資料の `note` は「旧版の記載は採用せず」など制作者向けの文面なので、出典名は URL とメモの種類から組み立てる（`sourceLabel`。メモ冒頭の「資料名」があればそれを使う）。同じ資料名が続くときは（2）（3）を付ける。
- **ページ内のURL重複**：県ページは「窓口欄 → 手数料欄 → ローカル運用欄」の順に `usedUrls` で既出URLを除いてから出典を描画する（`takeNew`）。納付方法の根拠が公式ページと同じ県は「上の窓口欄にある公式ページにも掲載」と1文で示す。
- **不許可・取下げの手数料**：還付しないことを公式に確認できたのは滋賀県（https://www.pref.shiga.lg.jp/ha00/7271.html）だけ。全県共通の断定はせず、「滋賀県のように明記している県がある」と書く。
- **12都府県の詳細**：`deep_12prefs` の提出先は既存の短い `submission_routing`（比較ハブ・導入文用）を残し、詳しい文章を `submission_detail` に入れた。12都府県は「提出先・部数・標準処理期間・常勤性・独自ルール・標準処理期間の比較・一次資料」と専用FAQで本文4,641〜5,143字（診断ツールを除く `<main>` のテキスト）。その他33県は平均3,128字。
- **Neon 原稿の取り込み**：10本は `scripts/data/import-phase2-guides.mjs` で `src/data/guides-phase2.ts` に変換し、その後の推敲は TS を直接編集した（スクリプトは再実行しない）。`check-build.mjs` は `guides.ts` と `guides-phase2.ts` の両方から `slug: '…'` を拾う。取り込み時に一次資料で裏付けられない数値・一般化を外した主な点：決算変更届の「始末書必須の県が多い」「納税証明書は3年まで」（法令に一律の始末書規定はなく、関東地方整備局は大臣許可で遅延理由・再発防止策を確認する場合がある、と改めた）、常勤性の「資格確認書は大半の県で不可」（東京・神奈川・埼玉・千葉は事業所名入りなら可、滋賀県と四国地方整備局は不可）、解体・電気・法人成りの手数料額、残高証明書の「1カ月・4週間」、更新ハガキの「原則届かない」。
- **法令URL**：e-Gov は `https://laws.e-gov.go.jp/law/{法令ID}` の通常URLを使い、`?occasion_date` や API URL は使わない。電気工事業法の法令IDは `345AC1000000096`（`345AC0000000096` は別法令）。
- **同一文末3連続**：Neon 原稿は「〜ます。」が続きやすく、strict 検査で10本すべてが落ちた。埋め込みツールの結果文（「〜です。〜進めます。」）も記事本文の `<p>` として数えられるため、ツール節の導入文は「〜してみましょう。」で終えると連続を切りやすい。
- **愛知県の公式サイト**：`pref.aichi.jp` はボット対策（Imperva）で curl もヘッドレス Chromium も 302/403 になる（トップページも同じ）。リンク切れ判定から外し、ブラウザで確認する。
