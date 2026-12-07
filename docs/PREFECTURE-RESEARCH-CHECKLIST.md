# 都道府県DB 拡充チェックリスト（残り23県 → 全国47都道府県制覇）

初期MVPの主要13都道府県に、2026-12 の第1弾（茨城・栃木・群馬・新潟・長野）と第2弾（岐阜・三重・滋賀・岡山・熊本・福島）を加えた **24都道府県** を一次確認済み（`status: "published"`）で公開しています。
残り23県は `src/data/prefectures.json` に `status: "draft"` としてスキーマ投入済みのため、**毎日5県ずつ Claude で公式HPを確認して `published` に切り替えるだけで、1週間で全47都道府県を完全制覇**できます。

---

## 現在の状況
- **公開済み（24都道府県）**：北海道・宮城県・福島県・茨城県・栃木県・群馬県・埼玉県・千葉県・東京都・神奈川県・新潟県・長野県・岐阜県・静岡県・愛知県・三重県・滋賀県・京都府・大阪府・兵庫県・岡山県・広島県・福岡県・熊本県
- **未確認・draft（23県）**：下記チェックリスト参照（Batch 1 は 2026-12-01、第2弾6県は 2026-12-07 に一次確認済み）
- **2026-12-07 外部リンク総点検**：公開18都府県の外部URLを全件GETし、404・名前解決失敗だった9都道府県24欄を公式のHTTPS 200ページへ差し替え済み

---

## 優先拡充バッチ（検索需要順・1日1バッチ推奨）

### Batch 1：関東・甲信越の残り（需要高）
- [x] 茨城県 (`ibaraki`)
- [x] 栃木県 (`tochigi`)
- [x] 群馬県 (`gunma`)
- [x] 新潟県 (`niigata`)
- [x] 長野県 (`nagano`)

### Batch 2：中部・関西の残り（需要高）
- [x] 岐阜県 (`gifu`)
- [x] 三重県 (`mie`)
- [x] 滋賀県 (`shiga`)
- [ ] 奈良県 (`nara`)
- [ ] 和歌山県 (`wakayama`)

### Batch 3：中国・九州の主要県（需要高）
- [x] 岡山県 (`okayama`)
- [ ] 山口県 (`yamaguchi`)
- [x] 熊本県 (`kumamoto`)
- [ ] 鹿児島県 (`kagoshima`)
- [ ] 沖縄県 (`okinawa`)

### Batch 4：東北・北陸
- [ ] 青森県 (`aomori`)
- [ ] 岩手県 (`iwate`)
- [ ] 秋田県 (`akita`)
- [ ] 山形県 (`yamagata`)
- [x] 福島県 (`fukushima`)

### Batch 5：北陸・山梨・山陰
- [ ] 富山県 (`toyama`)
- [ ] 石川県 (`ishikawa`)
- [ ] 福井県 (`fukui`)
- [ ] 山梨県 (`yamanashi`)
- [ ] 鳥取県 (`tottori`)
- [ ] 島根県 (`shimane`)

### Batch 6：四国・九州残り
- [ ] 徳島県 (`tokushima`)
- [ ] 香川県 (`kagawa`)
- [ ] 愛媛県 (`ehime`)
- [ ] 高知県 (`kochi`)
- [ ] 佐賀県 (`saga`)
- [ ] 長崎県 (`nagasaki`)
- [ ] 大分県 (`oita`)
- [ ] 宮崎県 (`miyazaki`)

---

## Claude へそのまま貼って使える拡充プロンプト

```text
CLAUDE.md の公開ゲート基準に従って、docs/PREFECTURE-RESEARCH-CHECKLIST.md の Batch 1（茨城・栃木・群馬・新潟・長野）の建設業許可窓口を各県公式HPから一次確認してください。

各県について以下を正確に調べて src/data/prefectures.json を更新し、全項目確認できた県のみ status を "published"・verified_date を今日の日付にしてください：
1. department（担当課名＋土木事務所等が実務窓口ならその旨）
2. address（代表窓口住所）
3. hours（公式記載の受付時間。明記なければ「公式HPに明記なし（担当課へご確認ください）」）
4. phone（代表/直通電話番号）
5. fee_new / fee_renew（知事新規90,000円・更新50,000円）
6. electronic_apply（JCIP電子申請対応状況）
7. apply_method（電子・窓口・郵送・電子納付など）
8. official_url / guidebook_url / form_url（実在する公式ページURL）
9. local_note（その県特有の申請窓口・予約・証紙廃止などの実務注意点 2〜3文）

更新後、docs/PREFECTURE-RESEARCH-CHECKLIST.md にチェックを入れ、`npm.cmd run check` を実行して検証合格まで完了してください。
```
