# AGENTS.md

**新本番は SukimaStock/yumaniwa-town-live（https://yumaniwa.town/）。旧版 SukimaStock/yumaniwa-town は保存専用。通常のリリースで変更・転送しない。**

制作元は yumaniwa-town-staging。公開を承認した差分だけをこのリポジトリで検証し、PRを通す。旧版の保存データは移行・同期しない。新旧の配信先と復元先を分け、Plausible では共通のサイト内で新旧を別々に集計する。

**ここは本番（公開・保守・復旧）です。町を育てる作業は [Stagingの制作ルール](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/AGENTS.md) から始めます。**

本番を変更するときは [安全運用](OPERATIONS.md) と [リリース手順](RELEASE-WORKFLOW.md) に従い、作者が今回明示した範囲だけを本番の最新 main から分岐した作業ブランチに反映する。文書の更新に町や作品の公開を含めない。

## 1. このリポジトリの目的

湯間庭町は、個人制作したゲーム、触れるらくがき、記事などを、ひとつの架空の温泉町の中で歩いて見つけられるWebサイトです。

公開URL:
https://yumaniwa.town/

`README.md` は一般の訪問者向けです。開発手順、内部構造、デバッグ方法などを `README.md` に追加しないでください。

## 2. 基本方針

- 既存の世界観、URL、ID、データ構造をできるだけ維持する。
- 指示されていない大規模リファクタやファイル移動をしない。
- 通常のコンテンツ追加では `main.js` を変更しない。
- 既存アセットを、明示的な指示なしに削除・置換しない。
- 変更は必要最小限にし、既存作品への導線を壊さない。
- 公開ページに開発用UIやデバッグ表示を残さない。
- SEO・OGP・ホーム画面追加用のメタ情報を変更する場合は、既存設定を確認してから行う。

## 3. 町の制作は Staging で行う

| 依頼 | Staging で参照する手順 |
| --- | --- |
| 建物・小物・入口・通行範囲を変更 | [建物と入口](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/TOWN-BUILDING.md)・[配置データの契約](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/tools/SCENE-DATA-CONTRACT.md) |
| 人物や景観を描く、仕草や案内を追加 | [ピクセル基準](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/YUMANIWA-PIXEL-STANDARD.md)・[散歩と仕草](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/TOWN-EXPERIENCE.md) |
| 作品・記事・更新記録・展示ガイドを追加 | [制作・登録手順](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/OPERATIONS.md) |
| 公開候補の範囲や完成条件を確認 | [公開条件と確認項目](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/RELEASE-WORKFLOW.md) |

制作手順の更新先は Staging に一本化する。両環境の同名文書は役割が異なるため、一方をもう一方に上書きしない。参照先は最新の制作基準であり、本番に実装済みの機能は本番のコードと配信内容で確認する。

## 4. `main.js` を触る場合

`main.js` は町の本体ロジックです。

通常の記事追加、作品追加、更新履歴追加では変更しないでください。

次のような場合のみ変更対象になります。

- 町そのものの挙動を追加・修正する
- 共通UIを変更する
- 移動、調べる、作品プレイヤーなどの仕組みを変更する
- 新しいデータ形式を導入する

変更前に、データファイルだけで対応できないか確認してください。

## 5. 開発モード

`main.js` の先頭付近にある開発モード設定を使用する。

```js
var DEV_MODE_ENABLED = false;
```

公開状態では必ず `false` にする。

本番では `?dev=1` でも開発機能を有効にしない。初期HTMLに開発ボタンを置かず、`developer-access.js` は `main.js` の後に読み込む。

## 6. 作品・共通プレイヤーの保守

`data/works.js` の作品ID、設置場所、起動方法と実際の入口を照合する。`status: "open"` は町内表示を表す。公開許可は別に確認する。埋め込み作品は町から開いて操作し、閉じて歩けることを確かめる。外部作品はリンク先と町に戻った後の操作を確認する。

## 7. 既存作品の座標

Rakugaki Engine を使う作品は左下原点・上向きが正の Codea 式。既存の `createCodeaLayer()` にY反転を重ねない。町の座標や別の描画方式に一律適用しない。

## 8. SEO・公開ページのルール

ルート `index.html` に加え、各作品のSearch / Shareページは次の正本から生成する。

- `data/work-search-meta.js` → 日英文面・検索語彙・schemaType
- `tools/generate-work-search-pages.cjs` → `w/<id>/`、`en/w/<id>/`、`sitemap.xml` のgenerator
- `data/works.js` → 作品identity・町内runtime・launch

`w/<id>/index.html`、`en/w/<id>/index.html`、`sitemap.xml` は生成物なので直接編集しない。
production候補では `--env production` と、公開してよい**全作品ID集合**を `--published` に明示して生成・検査する。stagingのopen集合を自動採用しない。

特に以下を不用意に削除・変更しない。

- `<title>`
- `meta name="description"`
- `rel="canonical"`
- `hreflang="ja" / "en" / "x-default"`
- JSON-LD
- OGP (`og:*`)
- Twitter/X Card (`twitter:*`)

canonical は湯間庭町の公開URLを指す状態を維持する。作品Searchページは日本語・英語それぞれ自己canonicalとし、相互hreflangを保つ。

`README.md`、ページタイトル、description、OGP説明などの一般公開テキストに、内部の更新手順、デバッグ方法、パッチ手順などを混ぜない。

## 9. 変更時の確認

変更後は、該当範囲に応じて次を確認する。

- 町が起動する
- 駅前広場で操作できる
- 既存の移動先が壊れていない
- 「調べる」が使える
- 作品プレイヤーが開いて閉じられる
- 新しい記事・作品・更新履歴が意図した場所に出る
- 公開状態で開発UIが見えていない
- 既存の公開URLが変わっていない

## 10. AIへの重要な指示

作業を始める前に、対象ファイルと既存実装を読むこと。

ユーザーから「追加」「修正」など限定的な依頼を受けた場合、関係のない箇所まで整理・最適化しないこと。

不明点があっても、既存コードから安全に判断できる範囲では既存方式に合わせること。

文書と実装が食い違う場合は対象コミットと差分を確認する。実装の現状から、公開許可や安全確認の省略を推定しない。
