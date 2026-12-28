// AIが使いがちな不自然で独特な単語・言い回しを検出するtextlintルール。
// banned: 使わない語。見つけたら必ず言い換えるか消す。
// suspect: 文脈によっては正当だが、AIの文章に頻出する語。理由が言えなければ言い換える。
// patterns: 言い回し・構文の正規表現。labelがそのまま指摘文になる。
// frequent: 単語自体は普通だが、文書内で繰り返すとAIっぽくなる接続詞。回数で警告する。
// プロジェクト固有の語は .textlintrc.json の options で足す。
const banned = [
  "正本",
  // テンプレ結論・呼びかけ
  "いかがでしたか",
  "参考になれば幸いです",
  "今後の展開が注目され",
  "今後のさらなる発展",
  "ぜひ試してみてください",
  // 大げさな導入
  "の世界へようこそ",
  "秘密を解き明か",
  "核心に迫",
  "完全ガイド",
  "魔法の弾丸",
  "旅はまだ始まったばかり",
  "明るい未来",
  "急速に変化する社会において",
  "デジタル化が加速する昨今",
  "注目を集めているのが",
  "かつてないほど",
  "パラダイムシフト",
  "その答えは",
  "無限の可能性",
  "画期的なソリューション",
  "エンパワー",
];
const suspect = [
  // 大げさな動詞・比喩
  "掘り下げる",
  "深掘り",
  "俯瞰",
  "紐解く",
  "落とし込む",
  "寄り添う",
  "伴走",
  "腹落ち",
  "垣間見える",
  "浮き彫り",
  "色濃く",
  "手触り",
  "泥臭さ",
  "肌感",
  "血の通った",
  "地に足のついた",
  "等身大",
  "営み",
  "メンタルモデル",
  "刺さる",
  "効く",
  "効きます",
  "勝ち筋",
  // 抽象的な形容・名詞
  "網羅的",
  "包括的",
  "多角的",
  "解像度が高",
  "解像度を上げ",
  "粒度",
  "温度感",
  "肌感覚",
  "手触り感",
  "位置づけ",
  "在り方",
  "向き合う",
  "本質",
  "言語化",
  "文脈",
  "多岐にわたる",
  "さまざまな",
  // 空虚な強調・硬い万能語
  "適切な",
  "適切に",
  "重要です",
  "本記事では",
  "活用する",
  "活用して",
  "これにより",
  "特筆すべき",
  "画期的な",
  "革新的な",
  "飛躍的に",
  "極めて",
  "非常に",
  "大幅に",
  "持続可能な",
  "醸成",
  "策定",
  "欠かせない",
  "円滑な",
  "効果的な",
  "最先端",
  "堅牢な",
  "革命的な",
  "劇的な",
  "数多くの",
  "鍵を握る",
  "注目に値する",
  "重要な役割を果た",
  "鍵とな",
  "不可欠",
  "一助",
  "圧倒的",
  "魅力的な",
  "素晴らしい",
  "と言っても過言ではない",
  "と言えるでしょう",
  "ではないでしょうか",
  // 時間に依存する語（日付を書くか消す）
  "現在",
  "最新",
  "新しい",
  "今後",
  "近日",
  // 極端な語（具体的な範囲に置き換える）
  "すべて",
  "常に",
  "決して",
  "誰もが",
  // 簡単さの主張
  "簡単に",
  "単に",
  // 抽象語・比喩的なビジネス語
  "柔軟に",
  "しっかり",
  "本丸",
  "目玉",
  "示唆し",
  // カタカナ語（普通の日本語で言えるもの）
  "シームレス",
  "ロバスト",
  "スケーラブル",
];
const patterns = [
  {
    // アイランドアーキテクチャのアイランドを指す用法。地名や熟語の中の字は除く。
    regex: /(?<![\u4e00-\u9fff])島(?![\u4e00-\u9fff])/g,
    label: "使わない語: 「島」。アイランドと書く",
  },
  { regex: /ただ(?=[、。])/g, label: "簡単さの主張: 「ただ」" },
  { regex: /専門家によると/g, label: "曖昧な出典: 「専門家によると」" },
  { regex: /多くの研究/g, label: "曖昧な出典: 「多くの研究」" },
  { regex: /一般的に言われ/g, label: "曖昧な出典: 「一般的に言われ」" },
  { regex: /そもそも.+?とは何でしょうか/g, label: "大げさな導入" },
  { regex: /することができます/g, label: "冗長な言い回し: 「することができます」" },
  { regex: /ということが挙げられます/g, label: "冗長な言い回し: 「ということが挙げられます」" },
  { regex: /であると考えられています/g, label: "冗長な言い回し: 「であると考えられています」" },
  { regex: /という側面があります/g, label: "冗長な言い回し: 「という側面があります」" },
  { regex: /を可能にし/g, label: "翻訳調の言い回し: 「を可能にし」" },
  { regex: /を実現し/g, label: "翻訳調の言い回し: 「を実現し」" },
  { regex: /を促進し/g, label: "翻訳調の言い回し: 「を促進し」" },
  { regex: /が求められ/g, label: "翻訳調の言い回し: 「が求められ」" },
  { regex: /単なる.+?ではなく/g, label: "対比構文: 「単なる〜ではなく」" },
  { regex: /にとどまらず/g, label: "対比構文: 「にとどまらず」" },
  { regex: /ケースバイケース/g, label: "判断を避ける定型: 「ケースバイケース」" },
  { regex: /状況によって異なります/g, label: "判断を避ける定型: 「状況によって異なります」" },
  { regex: /注意が必要です/g, label: "判断を避ける定型: 「注意が必要です」" },
];
const frequent = ["さらに", "加えて", "したがって", "一方で", "このように"];
const frequentLimit = 2;

module.exports = (context, options = {}) => {
  const { Syntax, RuleError, report, getSource } = context;
  const allow = new Set(options.allow || []);
  const groups = [
    { words: [...banned, ...(options.banned || [])], label: "使わない語" },
    { words: [...suspect, ...(options.suspect || [])], label: "AIの文章に頻出する語" },
  ];
  return {
    [Syntax.Str](node) {
      const text = getSource(node);
      for (const { words, label } of groups) {
        for (const word of words) {
          if (allow.has(word)) continue;
          let index = text.indexOf(word);
          while (index !== -1) {
            report(
              node,
              new RuleError(
                `${label}: 「${word}」。普通の言葉に言い換えるか、消す。`,
                { index },
              ),
            );
            index = text.indexOf(word, index + word.length);
          }
        }
      }
      for (const { regex, label } of patterns) {
        for (const match of text.matchAll(regex)) {
          report(
            node,
            new RuleError(`${label}。普通の言葉に言い換えるか、消す。`, {
              index: match.index,
            }),
          );
        }
      }
    },
    [Syntax.Document](node) {
      const text = getSource(node);
      for (const word of frequent) {
        if (allow.has(word)) continue;
        const indexes = [];
        let index = text.indexOf(word);
        while (index !== -1) {
          indexes.push(index);
          index = text.indexOf(word, index + word.length);
        }
        if (indexes.length > frequentLimit) {
          report(
            node,
            new RuleError(
              `接続詞「${word}」が文書内に${indexes.length}回ある。減らすか、接続なしで書く。`,
              { index: indexes[frequentLimit] },
            ),
          );
        }
      }
    },
  };
};
