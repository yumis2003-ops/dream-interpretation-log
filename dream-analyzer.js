/**
 * 夢解析エンジン (dream-analyzer.js)
 * 
 * ローカル解析（ルールベース）と、オプションの Gemini API を使った
 * 高度なAI解析を提供するハイブリッドエンジン。
 */

// 夢占いの辞書データ
const DREAM_DICTIONARY = [
  {
    keys: ["落ちる", "落下", "崖", "階段", "空から"],
    interpretation: "何かに対する不安や、コントロールを失う恐怖を象徴しています。現在、強いプレッシャーや責任を感じている可能性があります。また、自分の計画や目標が高すぎることを警告している場合もあります。",
    tags: ["不安", "ストレス", "警告夢"],
    advice: "一度立ち止まって、現状の目標設定や計画が現実的であるか見直してみましょう。周囲の人に相談したり、休息を取ることが大切です。",
    score: 35
  },
  {
    keys: ["追われる", "追いかけられる", "逃げる", "魔物", "犯人", "怪物"],
    interpretation: "現実の課題、締め切り、あるいは避けて通りたい人間関係からの精神的なプレッシャーを直接反映しています。逃げても逃げても追いつかれるのは、その課題に根本的に向き合う必要があることを示唆しています。",
    tags: ["プレッシャー", "ストレス", "警告夢"],
    advice: "抱えている問題が大きすぎるように感じられるかもしれません。課題を小さなタスクに分解し、一つずつ整理して片付けていくのが効果的です。",
    score: 30
  },
  {
    keys: ["飛ぶ", "空を飛ぶ", "浮く", "浮遊", "上昇"],
    interpretation: "自由への強い欲求、束縛からの解放、あるいは新たな目標に向けて意欲が高まっている状態を意味します。自分の能力を発揮して、困難を乗り越えられるという自信の現れでもあります。",
    tags: ["吉夢", "自由", "意欲"],
    advice: "エネルギーが満ち溢れている時期です。やりたかったことに挑戦したり、一歩前へ踏み出す勇気を持つと良い結果につながるでしょう。",
    score: 85
  },
  {
    keys: ["死", "死ぬ", "殺される", "葬式", "遺体"],
    interpretation: "不吉な夢に見えますが、夢占いにおいては「再生」「新たなスタート」「状況の劇的な好転」を意味する最大級の吉夢（逆夢）です。古い自分から新しい自分へと生まれ変わる準備が整っています。",
    tags: ["吉夢", "再生", "転換期"],
    advice: "これまで悩んでいたことに決着がつき、新しいチャンスが巡ってくる予兆です。変化を恐れず、過去の執着を手放して進みましょう。",
    score: 90
  },
  {
    keys: ["遅刻", "間に合わない", "焦る", "電車を逃す", "試験に遅れる"],
    interpretation: "責任感やチャンスを逃すことへの恐怖、または自分の準備不足に対する不安を表しています。現実世界で時間的なゆとりや精神的な余裕が失われているサインです。",
    tags: ["不安", "ストレス", "警告夢"],
    advice: "スケジュールを詰め込みすぎていませんか？ 優先順位を決め、無理のないペース配分を心がけてみてください。",
    score: 40
  },
  {
    keys: ["水", "海", "川", "プール", "浸水", "溺れる"],
    interpretation: "水はあなたの「感情」や「無意識」を象徴します。水が澄んで美しければ運気の上昇や心がクリアな状態を示し、濁っていたり溺れる夢は、感情の制御ができなくなっていたり、健康面の不安を警告しています。",
    tags: ["感情", "健康状態", "対人関係"],
    advice: "澄んだ水の夢なら自信を持って進みましょう。溺れたり濁った水の夢なら、自分の感情をノートに書き出すなどして整理し、十分な休養をとりましょう。",
    score: 60
  },
  {
    keys: ["火", "火事", "炎", "爆発", "燃える"],
    interpretation: "強烈な情熱、破壊と再生、あるいは抑えきれない怒りやエネルギーを象徴します。激しく燃え盛る火事は、悪運が燃え尽き、運気が一気に好転する吉夢であることが多いです。ただし、煙が印象的な場合は不安やトラブルを暗示します。",
    tags: ["情熱", "転換期", "運気"],
    advice: "感情的な高ぶりをうまく創造的な活動や仕事に向けましょう。モヤモヤした感情があるなら、新しい趣味などに昇華させると良いです。",
    score: 75
  },
  {
    keys: ["恋愛", "恋人", "好き", "告白", "キス", "結婚"],
    interpretation: "誰かと深い絆を結びたいという欲求や、愛情不足感、または魅力的な人間関係を求める強い願望を表します。特定の好意を寄せる人物が登場する場合は、願望充足（こうなってほしいという願い）である場合が多いです。",
    tags: ["恋愛", "対人関係", "願望充足"],
    advice: "他者への関心が高まっている時期です。恋愛に限らず、友人や仕事仲間など周囲の人々と率直なコミュニケーションを交わすことで、関係が深まります。",
    score: 70
  },
  {
    keys: ["お金", "宝くじ", "拾う", "財布", "盗まれる", "払う"],
    interpretation: "お金は「エネルギー」「自己価値」「愛情」を象徴します。お金を得たり拾う夢は、一時的なエネルギーの充実や愛情への欲求を示し、盗まれる夢はエネルギーの浪費や、何かを失うことへの恐れを表します。",
    tags: ["運気", "願望充足", "不安"],
    advice: "自分の本当の価値に目を向けましょう。お金を失う夢を見た場合は、体調管理に気を配り、不必要なエネルギーの消耗を防ぐようにしてください。",
    score: 55
  },
  {
    keys: ["犬", "猫", "動物", "飼う", "襲われる"],
    interpretation: "周囲の対人関係や、あなた自身の本能的な一面を表します。犬は忠実な友人、部下、またはパートナーを象徴します。一方、猫は嫉妬、気まぐれ、あるいは秘密や女性的な人間関係を象徴することが多いです。",
    tags: ["対人関係", "直感", "本能"],
    advice: "身近な人との付き合い方を見直すきっかけにしましょう。犬が懐く夢なら良好な人間関係を維持し、猫の夢なら言葉の裏にある相手の本心に少し注意を払うと良いでしょう。",
    score: 65
  },
  {
    keys: ["仕事", "オフィス", "上司", "働く", "失敗", "プレゼン"],
    interpretation: "社会的役割、キャリアへの関心、またはそれに伴うプレッシャーを反映しています。仕事が順調に進む夢は自己効力感の高まりを示し、失敗する夢は現実の仕事に対する不安や責任感の裏返しです。",
    tags: ["仕事", "プレッシャー", "意欲"],
    advice: "仕事へのモチベーションが高い証拠ですが、同時に疲労も溜まっているかもしれません。オンとオフの切り替えを明確にすることを意識しましょう。",
    score: 58
  },
  {
    keys: ["迷う", "迷子", "道がない", "地図"],
    interpretation: "人生の選択肢に対する迷いや、将来の目標が見失われている感覚を表しています。現在の状況に対して葛藤や決断しきれない何かがあることを示唆しています。",
    tags: ["不安", "転換期", "警告夢"],
    advice: "焦って答えを出す必要はありません。まず目標や現状のデータを紙に書き出して客観的に整理し、優先順位を決めてみましょう。",
    score: 45
  }
];

// 感情表現によるスコア微調整用ワード
const POSITIVE_WORDS = ["楽しい", "嬉しい", "幸せ", "綺麗", "美しい", "気持ちいい", "スッキリ", "安心", "成功", "勝つ", "笑う", "輝く"];
const NEGATIVE_WORDS = ["怖い", "恐怖", "悲しい", "辛い", "苦しい", "怒り", "イライラ", "焦る", "寂しい", "気持ち悪い", "最悪", "失敗", "泣く"];

/**
 * 夢の内容テキストから、ローカルルールベースで深層心理の解釈とタグ付けを行う
 * @param {string} text 夢の内容
 * @returns {object} 解析結果 { interpretation, tags, advice, score }
 */
function localAnalyze(text) {
  if (!text || text.trim() === "") {
    return {
      interpretation: "夢の内容が短すぎるため、十分な解釈ができませんでした。少しでも覚えているキーワードや印象、その時の感情などを書き足してみてください。",
      tags: ["未分類"],
      advice: "夢を思い出すコツは、目が覚めてすぐ、体が動く前に頭の中で夢を反芻することです。",
      score: 50
    };
  }

  let matchedInterpretations = [];
  let detectedTags = new Set();
  let baseScoreSum = 0;
  let matchCount = 0;

  // 辞書マッチング
  for (const item of DREAM_DICTIONARY) {
    let matched = false;
    for (const key of item.keys) {
      if (text.includes(key)) {
        matched = true;
      }
    }
    if (matched) {
      matchedInterpretations.push(item.interpretation);
      item.tags.forEach(tag => detectedTags.add(tag));
      baseScoreSum += item.score;
      matchCount++;
    }
  }

  // 感情ワードによるスコア算出とタグ追加
  let positiveCount = 0;
  let negativeCount = 0;

  POSITIVE_WORDS.forEach(word => {
    if (text.includes(word)) positiveCount++;
  });
  NEGATIVE_WORDS.forEach(word => {
    if (text.includes(word)) negativeCount++;
  });

  // デフォルトスコア設定
  let finalScore = 50;
  if (matchCount > 0) {
    finalScore = Math.round(baseScoreSum / matchCount);
  }

  // 感情ワードによる微調整
  const emotionAdjustment = (positiveCount - negativeCount) * 5;
  finalScore = Math.max(1, Math.min(100, finalScore + emotionAdjustment));

  // スコアに基づくタグ追加
  if (finalScore >= 75) {
    detectedTags.add("吉夢");
  } else if (finalScore <= 35) {
    detectedTags.add("警告夢");
    detectedTags.add("ストレス");
  } else if (negativeCount > 1) {
    detectedTags.add("ストレス");
  }

  // 検出されたタグが空なら感情に応じたデフォルトを設定
  if (detectedTags.size === 0) {
    if (finalScore >= 60) {
      detectedTags.add("吉夢");
      detectedTags.add("穏やかな夢");
    } else if (finalScore <= 40) {
      detectedTags.add("ストレス");
      detectedTags.add("不安");
    } else {
      detectedTags.add("日常夢");
    }
  }

  // 解釈文の組み立て
  let finalInterpretation = "";
  if (matchedInterpretations.length > 0) {
    finalInterpretation = matchedInterpretations.join("\n\n");
  } else {
    finalInterpretation = "夢の中に現れた特定の強いシンボルは検出されませんでしたが、全体として日常の記憶整理や、心の中の静かな感情が反映されているようです。特に強いストレスや警告を示す要素は見当たりません。";
  }

  // アドバイスの組み立て
  let finalAdvice = "";
  const matchItems = DREAM_DICTIONARY.filter(item => {
    return item.keys.some(key => text.includes(key));
  });

  if (matchItems.length > 0) {
    finalAdvice = matchItems.map(item => item.advice).join(" また、");
  } else {
    finalAdvice = "穏やかな心身の状態を保つため、夜のリラックスタイムを大切にしてください。寝る前のハーブティーやストレッチがおすすめです。";
  }

  return {
    interpretation: finalInterpretation,
    tags: Array.from(detectedTags),
    advice: finalAdvice,
    score: finalScore
  };
}

/**
 * Gemini APIを使用して夢の解析を行う
 * @param {string} text 夢の内容
 * @param {string} apiKey Gemini APIキー
 * @returns {Promise<object>} 解析結果 { interpretation, tags, advice, score }
 */
async function geminiAnalyze(text, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const prompt = `あなたは非常に優れた夢占いの専門家、および臨床心理士です。
以下の「夢の内容」を読み解き、その深層心理を解釈し、関連するタグ（2〜4個）と、現実の生活への具体的なアドバイス、および夢のポジティブ度スコア（1〜100）を算出してJSON形式で返してください。

【夢の内容】
「${text}」

【出力JSONフォーマット】
{
  "interpretation": "深層心理の解釈（200文字〜300文字程度で、優しくかつプロフェッショナルな語り口で）",
  "tags": ["タグ1", "タグ2", "タグ3"],
  "advice": "現実生活での過ごし方や改善に向けたアドバイス（100文字程度）",
  "score": 夢のポジティブ度 (1から100の数値。100が最も明るく前向き、1が最も恐ろしくストレスフル。死ぬ夢などの逆夢はポジティブと判断してください)
}

【注意事項】
・出力は純粋なJSONオブジェクトのみにしてください（markdownコードブロックの \`\`\`json などの囲みは不要です。直接JSON文字列を返してください）。
・タグには、夢の性質に応じて「吉夢」「警告夢」「ストレス」「不安」「願望充足」「対人関係」「恋愛」「仕事」「転換期」などのタグを自動で適切に含めてください。`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.candidates[0].content.parts[0].text;

    // JSONのパース
    const parsedData = JSON.parse(responseText.trim());
    return {
      interpretation: parsedData.interpretation,
      tags: parsedData.tags,
      advice: parsedData.advice,
      score: parseInt(parsedData.score, 10) || 50
    };
  } catch (error) {
    console.error("Gemini APIでの解析に失敗しました。ローカル解析にフォールバックします。", error);
    // エラー時はローカル解析結果に警告タグをつけて返す
    const localResult = localAnalyze(text);
    localResult.interpretation = "[APIエラーによるフォールバック解析]\n\n" + localResult.interpretation;
    return localResult;
  }
}

/**
 * 夢の解析を実行する（APIキーの有無で自動切り替え）
 * @param {string} text 夢の内容
 * @param {string} [apiKey] オプションのGemini APIキー
 * @returns {Promise<object>} 解析結果
 */
export async function analyzeDream(text, apiKey) {
  if (apiKey && apiKey.trim() !== "") {
    return await geminiAnalyze(text, apiKey);
  } else {
    // 擬似的な非同期処理にする
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(localAnalyze(text));
      }, 800); // 少し考える間を演出
    });
  }
}
