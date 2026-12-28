// AIが使いがちな不自然で独特な単語・言い回しを検出するtextlintルール。
// banned: 使わない語。見つけたら必ず言い換えるか消す。
// suspect: 文脈によっては正当だが、AIの文章に頻出する語。理由が言えなければ言い換える。
// プロジェクト固有の語は .textlintrc.json の options で足す。
const banned = ["正本"];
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
  // 空虚な強調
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
  // カタカナ語（普通の日本語で言えるもの）
  "シームレス",
  "ロバスト",
  "スケーラブル",
];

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
    },
  };
};
