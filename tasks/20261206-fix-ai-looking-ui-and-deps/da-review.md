## 🔍 DAレビュー - Round 1

**レビュー対象**: `fix/ai-looking-design-and-deps`（main からの未コミット差分）
**レビュー日時**: 2026-12-06 11:30

### 指摘事項

#### [重要度: 高] テーマボタンの SVG 定数が TDZ に入り、main.js がページ読み込み時に落ちる
- **該当箇所**: `main.js:183`（呼び出し）、`main.js:193-194`（`const sunSVG` / `const moonSVG`）
- **問題**: `updateThemeButton(currentTheme)` はモジュールのトップレベル（183行目）で実行されるが、この関数が読む `sunSVG` / `moonSVG` は `const` で、宣言はその後ろ（193-194行目）にある。関数宣言は巻き上げられるが `const` は初期化されるまで TDZ（一時的デッドゾーン）にあるため、`ReferenceError: Cannot access 'moonSVG' before initialization` が投げられる。同じ並びで最小再現を作り、Node 20（mise）で再現を確認した。
- **理由**: 例外でモジュールの実行がそこで止まり、202行目以降がすべて動かなくなる。スムーズスクロール、Interests のモーダル（`showModal`）、モーダル外クリックでの閉じる処理、モバイルメニューのトグルが該当する。テーマボタンのアイコンも差し替わらず、クリックハンドラも登録されない（ハンドラの登録は例外が出る行の後）。差分前はアイコンが文字列リテラルだったので、このバグは今回の変更で入ったもの。`npm test` が 16/16 で通るのは、main.js を実行するテストが1つもないため（`dom.test.js` は `<script src>` の有無を見るだけ）。
- **提案**: `sunSVG` / `moonSVG` の定義を `updateThemeButton(currentTheme)` の呼び出しより前（例: 173行目の `// Theme toggling` の直下）に移す。あわせて回帰テストを追加する。jsdom 上で main.js を import（`await import('../main.js')`、`localStorage` / `matchMedia` は必要ならスタブ）し、例外が出ないこと、`#theme-toggle` が `<svg>` を含むこと、クリックで `data-theme` とアイコンが切り替わることを確認する。

#### [重要度: 中] `.card` を外したことで Interests の項目が背景に溶ける
- **該当箇所**: `index.html:182`、`style.css:293-295`、`style.css:310-319`
- **問題**: `.interests-list li` の背景は `var(--color-background)` で、`body` の背景（`style.css:62`）と同じ値。これまでは白い `.card` 面の上に乗っていたので薄いチップに見えていたが、カードを外すと項目の背景がページ背景と完全に一致する（ライト・ダークとも）。枠線もないので、8項目の 2×2 グリッドに見た目の境界がなく、ホバーするまでクリックできる範囲が分からない。`[View]` などのヒントは残るものの、「意図的にプレーン」ではなく「スタイルが抜け落ちた」ように見えるおそれがある。
- **理由**: レイアウトは崩れない（grid、gap、li の padding は残る）。ただ、クリックできる項目（モーダル起動）とクリックできない項目（Statistics、Futsal）の区別が背景色の差でしか付いていなかったので、それが消える。
- **提案**: どちらかを選ぶ。(a) li を `background: transparent; border: 1px solid var(--color-border);` にして、境界を罫線で示す。(b) カードを外す代わりに li の背景を `var(--color-surface)` にする。どちらも、新しく入れた `--color-border` トークンをそのまま使える。目視確認ができていない（timeline 23行目）ので、PR description に「ライト・ダーク両方の Interests 部分を目視確認してほしい」と明記する。

#### [重要度: 中] モバイルナビの `border-left` が同じルール内の `border: none` で打ち消されて効いていない
- **該当箇所**: `style.css:523` と `style.css:531`
- **問題**: `.nav-links`（768px 以下）で `border-left: 1px solid var(--color-border);` を追加したが、同じルールの後ろに既存の `border: none;` があり、ショートハンドが後勝ちで上書きする。
- **理由**: このルールに追加した行は効いていない（デッドコード）。ぼかしを外した代わりの区切り線のつもりなら、意図どおりになっていない。
- **提案**: `border: none;` を削除するか、`border-left` をその後ろに移す。

#### [重要度: 中] テストがバグの入った箇所を見ていない／一部は実装を変えても素通りする
- **該当箇所**: `tests/no-ai-slop.test.js:13-16, 18-21, 29-31`
- **問題**:
  1. 絵文字のテストは `index.html` しか読まない。以前の絵文字の出どころの1つは `main.js`（`'☀️' : '🌙'`）で、そこに絵文字が戻っても通ってしまう。高の指摘（TDZ）も、main.js を一切実行しないので検出できない。
  2. glassmorphism のテストは `.floating-nav` の最初のブロックしか見ない。モバイル `.nav-links` の `backdrop-filter`（これも今回外したもの）に戻っても通る。
  3. citation のテストは、インラインスタイルの文字列 `border-left: 3px solid var(--color-cta)` が無いことを確かめているだけ。同じアクセントバーが `.citation` クラスの CSS として戻っても通る（`css` は読み込み済みなのに使っていない）。DOM の振る舞いとしては、`.citation` 要素が存在し、`style` 属性を持たないことを確かめる方が意図に合う。
- **理由**: TDD の RED→GREEN は記録されているが、守りたい性質（絵文字なし／ぼかしなし／アクセントバーなし）を、実際に壊れうる経路の一部でしか固定していない。
- **提案**: (1) 絵文字の検査対象に `main.js` を加え、テーマトグルの振る舞いテストを追加する（高の指摘の提案と同じ）。(2) `css` 全体に `backdrop-filter` が `.modal::backdrop` 以外に出てこないことを検査する。(3) citation 要素に `style` 属性がないこと、かつ `.citation` ルールに `border-left` がないことを検査する。

#### [重要度: 低] 「AI-Native」の名残コメントとモーダル背景のぼかし
- **該当箇所**: `style.css:1`（`/* AI-Native Design System variables */`）、`style.css:394`（`/* Modals - AI-Native Style */`）、`style.css:417`（`.modal::backdrop { backdrop-filter: blur(8px) }`）
- **問題**: ユーザーには見えないので重要度は低い。ただ今回の主旨は「AI-Native UI の枠組みから離れる」ことなので、コメントが残っていると次に触る人（や AI）が MASTER.md の方針を正だと受け取る可能性がある。モーダル背景のぼかしは一般的な手法なので残してよいが、残したのが意図的なのかを TODO.md か PR description に一言書いておくと、レビュワーが迷わない。
- **提案**: コメントを中立的な表現（`/* Design tokens */`、`/* Modals */`）に変える。ぼかしは残すと明記する。

#### [重要度: 低] アイコンの意味と出典表記
- **該当箇所**: `index.html:195`（Running → 心拍の "activity" アイコン）、`index.html:199`（Futsal → ただの円）、`index.html:208`（Dance → きらめき "sparkle"）
- **問題**: 3つとも項目の意味とつながりにくい。特にきらめき（sparkle）アイコンは、2024年以降「AI 機能」の記号として広く使われているので、今回の目的と逆の印象を与えかねない。パスは Lucide のものに見える（ISC ライセンスで、著作権表示の同梱を求める）。
- **提案**: Dance のきらめきを別のモチーフ（例: 音符ではない人型、靴）に変えるか、アイコンなしにする。Lucide 由来なら、README か HTML コメントに `Icons: Lucide (ISC)` と一行書く。

#### [重要度: 低] インライン SVG の装飾属性
- **該当箇所**: `index.html:29-32`、`main.js:193-194`
- **問題**: テーマボタン内の SVG に `aria-hidden="true"` / `focusable="false"` がない。ボタン側に `aria-label="Toggle theme"` があるのでアクセシブルネームは正しく計算され、実害はない。
- **提案**: 任意。既存の hamburger/close の SVG と揃っているので、今回は直さなくてよい。

### 撤回・問題なしと判断した点
- **SVG のサイズ**: Interests の SVG は width/height 属性を持たないが、`.icon svg { width:18px; height:18px; display:block }` で寸法が決まる。flex の子要素なので巨大化しない。テーマボタンの SVG は width/height 属性を持つ。問題なし。
- **`--color-image-placeholder`**: 現在も `.card-image-placeholder`（`style.css:236`）で使われており、デッドコードではない。
- **`.ai-badge` / `.typing-container` / `@keyframes blink` / `hero.badge`**: CSS、HTML、JS、i18n（en/ja 両方）から残らず削除されている。
- **i18next を 26.7.2 に留めた判断**: 妥当。CI（`.github/workflows/test.yml`）は `jdx/mise-action` で `mise.toml` の Node 20 を使うので、Node 22 以上を要求する v27 にすると CI 環境と食い違う。advisory の修正バージョンが 26.7.2 で、`npm audit` は 0 件になっている。v27 は Node を 22 に上げる別タスクにするのが適切。
- **アクセシビリティ**: 削除した絵文字はもともと `aria-hidden` だったので、読み上げの内容は変わらない。タイプライター効果（点滅カーソルの無限アニメーション）を外したのはむしろ改善。Interests の SVG は `aria-hidden` の span の中にある。新しい a11y の退行は見当たらない。
- **スコープ**: 変更はどれも、調査で挙がった特徴かユーザーが選んだ「ターゲット修正」の範囲に収まっている。カードの影と角丸を軽くした変更は調査で根拠付けられた範囲の内側で、ブランドカラーとフォントには触れていない。スコープの逸脱はない。

### 良い点
- i18next のメジャーバージョンを決める際、記憶に頼らず公式の移行ガイドで Node の要件を確認し、CI の Node と整合する最小のバージョンを選んでいる。
- 赤→緑の TDD の記録が timeline にある（RED 4/5）。
- 目視確認ができなかったことを正直に timeline に書いている（23行目）。
- 新しいトークン `--color-border` をライト・ダーク両方に定義していて、ダークテーマが壊れない。
- 不要になった CSS、JS、i18n キーを取りこぼしなく削除している。

### 総評
方向性と調査の裏付けは良い。ただ main.js の TDZ によってテーマ切り替え・モーダル・モバイルメニューがすべて動かなくなる致命的な退行がある。単体テストが main.js を一度も実行しないため、16/16 のまま見逃されている。定数の位置を移す1行の修正に加えて、main.js を実際に読み込む振る舞いテストを足してほしい。あわせて、Interests 項目の背景がページ背景と一致する問題と、`border-left` が打ち消されている問題を直せば、再レビューで LGTM になる見込み。

### 判定
- [ ] ✅ LGTM（問題なし、マージ可能）
- [x] 🔧 要修正（指摘対応後、再レビュー）
- [ ] 🚨 要相談（人間の判断が必要）

---

## 🔍 DAレビュー - Round 2

**レビュー対象**: `fix/ai-looking-design-and-deps`（Round 1 指摘への修正後の未コミット差分）
**レビュー日時**: 2026-12-06 11:45

### Round 1 指摘の対応状況
| Round 1 指摘 | 状態 | 確認方法 |
|---|---|---|
| [高] main.js の TDZ によるクラッシュ | 解消 | `sunSVG`/`moonSVG` の定義が `updateThemeButton(currentTheme)` の呼び出しより前に移っている（`main.js:174-175`）。**ミューテーション検証**: スクラッチ環境のコピーで定数を元の位置に戻すと、`tests/main-interactivity.test.js` の2件が `ReferenceError: Cannot access 'moonSVG' before initialization` で失敗した。回帰テストは実際にバグを検出できる |
| [中] Interests 項目が背景に溶ける | 解消 | `.interests-list li` が `var(--color-surface)` と `1px solid var(--color-border)` を使う。ページ背景と区別でき、回帰テストもある |
| [中] モバイルの `border-left` が打ち消されている | 解消 | `border: none;` を削除。デスクトップの `.nav-links`（`style.css:159`）は border を設定していないので、削除による副作用はない |
| [中] テストが弱い（emoji / blur / citation） | 一部解消 | emoji の検査は main.js も対象になった。citation の検査は CSS ルールも見るようになった。**blur の検査は未解消**（下記） |
| [低] AI-Native のコメント、sparkle アイコン、出典表記、aria-hidden | 解消 | どれも対応済み。`ai-context-card` の削除は、同じ AI ブランディングの残りで未参照なので、スコープ内と判断する |

`npm test` は 19/19、`npm run build` は成功（実装者の報告と、レビュワー側での `npm test` 再実行で確認）。

### 指摘事項

#### [重要度: 中] 「mobile nav」の blur 検査がデスクトップの `.nav-links` を見ていて、モバイルを検査していない
- **該当箇所**: `tests/no-ai-slop.test.js:23-24`
- **問題**: `css.match(/\.nav-links\s*\{[^}]*\}/s)` は最初に一致したブロックを返す。`.nav-links {` は `style.css:159`（デスクトップ）と `style.css:517`（`@media (max-width: 768px)` の中）の2か所にあり、返るのはデスクトップ側。**ミューテーション検証**: モバイルの `.nav-links` に `backdrop-filter: blur(20px);` を戻しても、テストはすべて通った（19/19 のまま）。
- **理由**: テスト名は「desktop or mobile nav」と言っているのに、モバイルを守っていない。名前と中身が食い違うテストは、「守られている」という誤った安心感を与える。
- **提案**: `css.matchAll(/\.nav-links\s*\{[^}]*\}/g)` で全ブロックを検査する。もっと簡単なのは、CSS 全体から `.modal::backdrop` ブロックを除いたうえで `backdrop-filter` が出てこないことを検査する方法（例: `css.replace(/\.modal::backdrop\s*\{[^}]*\}/, '')` の結果に `backdrop-filter` が含まれない）。`/s` フラグは `[^}]` に意味がないので外してよい。

#### [重要度: 低] テーマ切り替えのテストが、アイコンが入れ替わったことを確かめていない
- **該当箇所**: `tests/main-interactivity.test.js:34`
- **問題**: クリック後に「`svg` がある」ことしか確かめていない。`updateThemeButton` が何もしなくても通る。テスト名の「swaps the icon」と食い違う。
- **提案**: クリックの前後で `svg.classList`（`icon-moon` ↔ `icon-sun`）が変わることを確かめる。

### 良い点
- 回帰テストが main.js を本当に実行する（`vi.resetModules()` とダイナミック import を使う）。元のバグを検出できることもミューテーションで確かめた。
- `border: none` を消す前に、デスクトップ側に副作用がないことを確認している。
- Dance と Futsal のアイコンを、意味の通るモチーフに描き直した。
- モーダル背景のぼかしを意図的に残したことを、コメントで理由と一緒に明示している。

### 総評
Round 1 の重要度「高」は解消した。回帰テストが実際に効くことも確認した。残りはテストだけの問題で、モバイルのぼかし検査が対象を取り違えている（中、1行で直せる）のと、アイコンの入れ替えを検証していない（低）の2点。どちらも本番の挙動には影響しないので、PR 作成前に直すことを強く推奨したうえで LGTM とする。

### 判定
- [x] ✅ LGTM（問題なし、マージ可能）— ただし PR 作成前に、上記「中」のテスト修正（1行）を入れることを推奨
- [ ] 🔧 要修正（指摘対応後、再レビュー）
- [ ] 🚨 要相談（人間の判断が必要）
