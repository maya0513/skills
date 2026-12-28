# textlint

textlintは表層の機械検査である。一文の長さ、読点の数、文体の統一、二重否定、ら抜き言葉、同じ助詞の連続、冗長な表現と、AIが使いがちな不自然な単語・言い回しを検出する。接続詞の連打は文書内の回数で警告する。太字+コロンの箇条書き、絵文字装飾、文中・見出しの太字、述語+コロンで終わる文の後に続く箇条書きは `preset-ai-writing` が検出する。内容の重複、肥大化、置き場所、読者に合っているかは判定できないので、SKILL.mdの原則と例で判断する。

## 導入

プロジェクトごとに設定を持つ。skillの `assets/` から雛形をコピーする。

1. `assets/textlintrc.json` をプロジェクトルートへ `.textlintrc.json` としてコピーする。
2. `assets/textlint-rule-no-ai-words/` をプロジェクトの `tools/` へコピーする。
3. devDependenciesへ入れる。

```bash
npm install --save-dev textlint textlint-rule-preset-ja-technical-writing @textlint-ja/textlint-rule-preset-ai-writing ./tools/textlint-rule-no-ai-words
```

pnpmやyarnでも同じで、最後の1つはローカルディレクトリへの依存として入る。

実行コマンドはjustfileなどの開発用コマンドに置く。

```bash
npx textlint README.md AGENTS.md
```

## 指摘への対処

- errorは直す。
- `no-ai-words` のwarningは2種類ある。「使わない語」は必ず言い換えるか消す。「AIの文章に頻出する語」は、その語でなければならない理由が言えなければ普通の言葉に言い換える。
- 指摘を消すために不自然な文へ書き換えない。文の側ではなく設定の側が合っていない場合は、設定を調整する。

## 設定の調整

雛形はである調の文書を前提にしている。ですます調の文書では `no-mix-dearu-desumasu` の `preferInBody` と `preferInList` を変える。

プリセットのうち2つは無効にしてある。連続する漢字の長さは複合名詞で例外が多く、弱い表現は「かもしれない」のような正当な不確実性まで止めるためである。必要になったら有効化する。

プロジェクト固有の語は `.textlintrc.json` の `no-ai-words` に足す。

```json
"no-ai-words": {
  "severity": "warning",
  "banned": ["使わない語"],
  "suspect": ["頻出を避けたい語"],
  "allow": ["このプロジェクトでは正当な語"]
}
```

語のリストは育てるものである。不自然な語を見つけたら `assets/textlint-rule-no-ai-words/index.js` のリストへ足し、誤検出が多い語は外す。
