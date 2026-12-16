# 湯間庭町 リリース運用

**新本番は SukimaStock/yumaniwa-town-live（https://yumaniwa.town/）。旧版 SukimaStock/yumaniwa-town は保存専用。通常のリリースで変更・転送しない。**

制作元は yumaniwa-town-staging。公開を承認した差分だけをこのリポジトリで検証し、PRを通す。旧版の保存データは移行・同期しない。新旧の配信先と復元先を分け、Plausible では共通のサイト内で新旧を別々に集計する。

**制作・検証は Staging、公開・保守・復旧は本番で行う。** 作品の完成条件、町の建物や仕草の制作基準は [Staging の制作ルール](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/AGENTS.md) と [公開条件](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/RELEASE-WORKFLOW.md) を参照する。ここでは本番への移送と公開後の確認を扱う。

## 基本フロー

1. 町と作品の変更はまず Staging で確認する。実機・表示・導線の確認結果と未確認事項を分けて記録する。
2. 作者が今回の本番反映を明示した対象と依存ファイルを選ぶ。Staging へのマージや検査成功だけでは公開しない。
3. 本番の最新 main から作業ブランチを作り、確認済みの差分だけを移す。本番固有の運用文書は本番側で管理し、Staging の同名文書で置き換えない。
4. [本番の安全運用](OPERATIONS.md) に従い、PR の差分と Production Safety Checks の成功を確認してマージする。
5. マージしたコミットの GitHub Pages 配信結果、変更した公開URL、両環境の差分を確認する。問題時は [事故時の戻し方](OPERATIONS.md#事故時の戻し方) に従う。

## 本番を直接修正した場合

障害や公開中の不具合など、緊急対応として本番を先に修正することは許容する。

ただし、その場合は対応完了後に共通部分の修正を必ず staging に戻す。本番固有の設定と文書は本番で保つ。

本番だけに共通部分の修正を残したまま、次の staging 作業を進めない。

## Search / Share v2

作品Search / Shareの正本は `data/work-search-meta.js`、生成器は `tools/generate-work-search-pages.cjs` とする。
日本語は `/w/<id>/`、英語は `/en/w/<id>/`。両方を自己canonicalとし、`ja / en / x-default` のhreflangで相互接続する。

`w/<id>/index.html`、`en/w/<id>/index.html`、`sitemap.xml` は生成物として直接編集しない。
production反映時は、公開してよい全作品IDを `--published` に明示し、`--env production` で生成後に `--check` を通す。stagingのopen集合をproductionへ自動採用しない。

新報記事を含む場合は `--articles` に残す記事ID全件を指定する。生成と検査は同じ対象で行い、本番固有の独立ページや新報へのリンクを保つ。

検索流入のために作品にないジャンル・評価語・意味を足さない。固有作品名をSEO都合で勝手に英訳・改名せず、必要な別名はmetadataの `alternateNames` で管理する。 `terms` はmeta keywordsには出力しない。

## 本番反映前の確認

本番へ反映する前に、少なくとも以下を確認する。

- staging で対象機能が正常に動くこと
- staging にだけ残す実験コードやデバッグコードが混ざっていないこと
- 本番固有の設定、検索・計測、運用文書を保っていること
- 共通部分の修正が本番側にだけある場合は、先に staging へ取り込んでから反映すること
- 作品追加時は、町内導線・直リンク・Manifest・更新履歴・必要な会話や計測も合わせて確認すること

## 差分がずれた場合

staging と本番の双方に独自変更がある場合、どちらか一方で丸ごと上書きしない。

変更内容を確認し、

1. 本番にしかない共通部分の修正を staging に戻す
2. staging で統合状態を確認する
3. 統合済み staging を基準に本番へ反映する

の順で解消する。

---

制作方法の変更は Staging に集約し、本番で必要な公開・保守手順だけをここで更新する。
