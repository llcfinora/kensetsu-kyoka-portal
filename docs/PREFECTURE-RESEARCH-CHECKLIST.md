# 都道府県DB 拡充チェックリスト（45都道府県公開／残り岩手・高知の2県）

2026-12-08 時点で **45都道府県公開（残り岩手・高知2県はJCIP明記なしのためdraft）** です。
初期MVPの主要13都道府県、2026-12 の第1弾（茨城・栃木・群馬・新潟・長野）、第2弾（岐阜・三重・滋賀・岡山・熊本・福島）に、第3弾21県（一次資料：`research-master/kyoninka/batch3a_12prefs_sources.md`・`batch3b_11prefs_sources.md`）を加えました。
岩手県・高知県は知事許可のJCIP対応可否が公式資料に明記されていないため、`src/data/prefectures.json` に `status: "draft"` のまま保持しています。

---

## 現在の状況
- **公開済み（45都道府県）**：岩手県・高知県を除く全都道府県
- **draft（2県）**：岩手県（`iwate`）・高知県（`kochi`）。公開必須4項目のうち `electronic_apply`（知事許可のJCIP対応可否）が公式資料で確認できないため。県の公式案内にJCIP対応が明記された時点で再確認して公開する
- **2026-12-07 外部リンク総点検**：当時公開中の18都府県の外部URLを全件GETし、404・名前解決失敗だった9都道府県24欄を公式のHTTPS 200ページへ差し替え済み
- **2026-12-08 第3弾公開**：青森・秋田・山形・富山・石川・福井・山梨・奈良・和歌山・鳥取・島根・山口・徳島・香川・愛媛・佐賀・長崎・大分・宮崎・鹿児島・沖縄の21県。受付時間や郵送可否が公式HPに明記されていない県は、その旨と確認先をそのまま表示している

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
- [x] 奈良県 (`nara`)
- [x] 和歌山県 (`wakayama`)

### Batch 3：中国・九州の主要県（需要高）
- [x] 岡山県 (`okayama`)
- [x] 山口県 (`yamaguchi`)
- [x] 熊本県 (`kumamoto`)
- [x] 鹿児島県 (`kagoshima`)
- [x] 沖縄県 (`okinawa`)

### Batch 4：東北・北陸
- [x] 青森県 (`aomori`)
- [ ] 岩手県 (`iwate`)：知事許可のJCIP対応可否が公式資料に明記なし
- [x] 秋田県 (`akita`)
- [x] 山形県 (`yamagata`)
- [x] 福島県 (`fukushima`)

### Batch 5：北陸・山梨・山陰
- [x] 富山県 (`toyama`)
- [x] 石川県 (`ishikawa`)
- [x] 福井県 (`fukui`)
- [x] 山梨県 (`yamanashi`)
- [x] 鳥取県 (`tottori`)
- [x] 島根県 (`shimane`)

### Batch 6：四国・九州残り
- [x] 徳島県 (`tokushima`)
- [x] 香川県 (`kagawa`)
- [x] 愛媛県 (`ehime`)
- [ ] 高知県 (`kochi`)：知事許可のJCIP対応可否が公式資料に明記なし
- [x] 佐賀県 (`saga`)
- [x] 長崎県 (`nagasaki`)
- [x] 大分県 (`oita`)
- [x] 宮崎県 (`miyazaki`)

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
