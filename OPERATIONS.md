# 湯間庭町 安全運用ルール

**新本番は SukimaStock/yumaniwa-town-live（https://yumaniwa.town/）。旧版 SukimaStock/yumaniwa-town は保存専用。通常のリリースで変更・転送しない。**

制作元は yumaniwa-town-staging。公開を承認した差分だけをこのリポジトリで検証し、PRを通す。旧版の保存データは移行・同期しない。新旧の配信先と復元先を分け、Plausible では共通のサイト内で新旧を別々に集計する。

**制作ルールの正本は [Staging](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/AGENTS.md) に置く。本番は公開中の町を保守し、承認された変更だけを受け入れる。**

- 日常の編集・作品追加・町の調整は `yumaniwa-town-staging`
- YumaniwaDesk は staging 専用
- 本番 `yumaniwa-town-live` の main に直接書き込まない
- 本番反映は production 用 branch → PR → Production Safety Checks → merge
- 緊急で本番を直接修正した場合も、共通部分の修正を必ず staging へ戻す

## 基本フロー

1. 制作依頼は [Staging の作業手順](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/OPERATIONS.md) に進む。Working Copy の同期、YumaniwaDesk の編集、作品登録はそちらで扱う。
2. 本番反映の依頼では [リリース手順](RELEASE-WORKFLOW.md) に沿って対象、確認した Staging のコミット、本番の基準コミット、含めない差分を確認する。
3. 本番固有の設定や保守文書の変更は本番の作業ブランチで扱う。制作手順はリンクで参照し、公開環境に複製しない。文書のみの依頼では、コード・台帳・公開設定の変更が混ざっていないことを確認する。
4. 下記の「production の変更ルール」に沿ってマージし、同じコミットの GitHub Pages の結果を確認する。表示や操作が変わる場合は該当する公開URLでも確かめる。

## Search / Share v2

作品の検索・共有ページは手編集しない。

- `data/works.js`: 作品identity・町内runtime・launchの正本
- `data/work-search-meta.js`: 日英文面・検索語彙・schemaTypeの正本
- `tools/generate-work-search-pages.cjs`: 日英Searchページとsitemapのgenerator
- `w/<id>/index.html`、`en/w/<id>/index.html`、`sitemap.xml`: 生成物

production候補branchで、公開を許可した**全作品ID集合**を `--published` に明示し、`--env production --write` の後に同じ条件で `--check` を通す。metadataが存在するだけでは公開対象にならない。stagingのopen集合をそのままproduction公開集合へ使わない。

## スマホ作品の表示確認

登録方法は [Staging の作品追加手順](https://github.com/SukimaStock/yumaniwa-town-staging/blob/main/OPERATIONS.md#作品を町に置く) を参照する。公開候補では既存の表示寸法、上部バーの収納、作品を閉じる操作を確認する。

スマホは小型縦画面（例 375×667）、余白のある縦画面（390×844）、横画面（844×390）で確認する。ノブのタップ範囲が作品に重ならず、既存の余白で足りる場合は作品が移動・縮小せず、固定比率の画面が歪まないことを見る。完全収納作品ではタップでノブを呼び出しても絵が動かず、ノブ→バー→町へ戻れることも試す。

## 本番反映前の確認

少なくとも以下を確認する。

- staging で対象機能が正常に動く
- staging にだけ残す実験コードやデバッグコードが本番へ混ざらない
- 本番固有の設定や文書と、staging に戻すべき共通修正を区別する
- 共通修正が本番にだけある場合は先に staging へ戻す
- staging の `noindex,nofollow` を production へ持ち込まない
- production の `main.js` は `DEV_MODE_ENABLED = false` を維持
- production の開発UIは通常アクセスで表示されない
- 作品追加時は町内導線・直リンク・Manifest・必要アセット・更新履歴を確認
- 既存公開URLを壊していない

## staging と production がずれた場合

双方に独自変更がある場合、どちらか一方で丸ごと上書きしない。

1. 共通ファイルの差分を一覧化する。
2. staging にだけあるファイルを確認する。
3. production にだけあるファイルを確認する。
4. 本番固有の設定・文書を残し、共通部分の修正を staging へ戻す。
5. staging 専用差分を明確にする。
6. staging で統合状態を確認する。
7. 統合済み staging を基準に production へ昇格する。

## staging 専用として残してよいもの

例:

- ルート `index.html` の `noindex,nofollow`
- staging 用の開発UI
- debug スクリプト
- 実験用ファイル
- staging 専用 Service Worker キャッシュ名
- staging だけで使用する検証資料

これらを production へ丸ごとコピーしない。

## production の変更ルール

GPT / ChatGPT から production `main` へ直接書き込まない。

本番のコード、公開設定、運用文書を変更する場合は次の順に進める。

1. branch を作る
2. 必要な差分だけを入れる
3. PR を作る
4. 差分を確認する
5. Production Safety Checks を通す
6. merge する

production 固有の次の条件を守る。

- `index.html` に `noindex` を入れない
- `main.js` の既定値は `DEV_MODE_ENABLED = false`
- 本番では `?dev=1` を含め開発機能を起動しない。開発ボタンは初期HTMLへ置かず、stagingでのみ利用する
- `developer-access.js` は `main.js` より後に読み込む

## 緊急で production を直接修正した場合

障害対応などで本番を先に修正した場合、その修正を放置しない。

1. 本番修正を確認する。
2. 共通部分の修正を staging へ戻す。本番固有の設定と文書は本番で保つ。
3. staging で統合状態を確認する。
4. 以後は再び staging → production の通常フローへ戻す。

## やってはいけないこと

- YumaniwaDesk で production を直接編集する
- staging と production の片方をもう片方へ丸ごと上書きする
- 古いローカルフォルダを Working Copy へ上書きする
- `main` に force push する
- 差分を見ずに Commit / Push する
- ChatGPT が staging を更新した後、PullせずDesk作業を続ける
- DeskのバックアップをGitリポジトリ内へ戻す
- production 固有のSEO・公開設定を staging の内容で上書きする

## 事故時の戻し方

### Commit前

- 本番の作業ブランチで差分を確認し、自分の作業で誤って加えた箇所だけを戻す。未コミットの別作業を保護する。

### Commit後・Push前

- Git履歴は残っているので、まず差分を確認する
- 必要なら新しい修正Commitを作る
- 履歴を書き換えない

### Push後

- force push で履歴を消さない
- 問題のCommitを打ち消す新しいCommitを作る
- staging / production の双方に影響がある場合は、先に正しい統合状態を staging で作る

## Commitメッセージ例

- `Docs: clarify production release responsibilities`
- `Release: promote approved town changes`
- `Fix: sync production correction back to staging`

`update` のように内容が分からない名前は、できるだけ避ける。

## 新旧のアクセス推移

Plausible のサイト ID は両版とも `sukimastock.github.io`。Events API の domain にはこの ID、url には実際のページ URL を使う。公開後、町と作品の直リンクを開き、新版の Hostname とページが記録され、旧版に混ざらないことを確認する。

- 「湯間庭町 旧版」は Hostname が `sukimastock.github.io` で Page に `/yumaniwa-town/` を含むもの。Staging と itch を除く。
- 「湯間庭町 新版」は Hostname に `yumaniwa.town` を含むもの。公開後に実際のホスト名を確認して完全一致に絞る。
- 毎週、同じ終了済みの7日間で旧版の Total visits と前週差を見る。旧版の割合は旧版訪問数 ÷ 新旧の訪問数合計。合計ゼロなら割合は出さない。全体集計には他の配信先も含まれる。訪問数の変化から個人の移行は判定できない。
- 旧版の流入が続く場合は、旧版の入口ページと参照元を確認する。旧版の自動転送や停止は行わない。
