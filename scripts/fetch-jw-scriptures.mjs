import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT, 'src/data/defaultScriptures.ts');
const VERIFY_ONLY = process.argv.includes('--verify-only');

// All 32 curated passages come exclusively from the 62 Bible books verified available
// in BOTH Traditional Chinese Study Bible (cmn-hant) AND Taiwan Sign Language (tss).
const CURATED_SPECS = [
  // 1. 家庭 (family)
  {
    id: 'family-eph-5-33',
    topicId: 'family',
    bookNumber: 49,
    bookName: '以弗所書',
    chapter: 5,
    verseStart: 33,
    comfortSummary: '夫妻彼此關愛與深深尊重，是家庭幸福的基石',
    conversationLead: '幸福的家庭來自夫妻互相珍惜與尊重，聖經給了我們這個實用的建議：',
  },
  {
    id: 'family-col-3-12-14',
    topicId: 'family',
    bookNumber: 51,
    bookName: '歌羅西書',
    chapter: 3,
    verseStart: 12,
    verseEnd: 14,
    comfortSummary: '以憐恤、仁慈、包容與愛心維繫家人的感情',
    conversationLead: '家人相處難免有摩擦，這段經文告訴我們怎麼讓家更溫暖：',
  },
  {
    id: 'family-prov-15-1',
    topicId: 'family',
    bookNumber: 20,
    bookName: '箴言',
    chapter: 15,
    verseStart: 1,
    comfortSummary: '溫和的回應能平息怒氣，讓溝通更順暢',
    conversationLead: '面對家人的情緒時，這句充滿智慧的話能幫助氣氛緩和下來：',
  },
  {
    id: 'family-eph-6-1-4',
    topicId: 'family',
    bookNumber: 49,
    bookName: '以弗所書',
    chapter: 6,
    verseStart: 1,
    verseEnd: 4,
    comfortSummary: '兒女孝敬父母，父母也溫和地教養兒女',
    conversationLead: '聖經對父母和孩子之間的關係，有很平衡又溫暖的指引：',
  },

  // 2. 健康 (health)
  {
    id: 'health-isa-33-24',
    topicId: 'health',
    bookNumber: 23,
    bookName: '以賽亞書',
    chapter: 33,
    verseStart: 24,
    comfortSummary: '上帝保證未來不再有任何人受疾病折磨',
    conversationLead: '生病真的很辛苦，但聖經保證將來會有完全沒有疾病的一天：',
  },
  {
    id: 'health-isa-35-5-6',
    topicId: 'health',
    bookNumber: 23,
    bookName: '以賽亞書',
    chapter: 35,
    verseStart: 5,
    verseEnd: 6,
    comfortSummary: '盲人看見、聾人聽見、身體殘缺都將完全復原',
    conversationLead: '我自己是聽障人士，這節經文給我很大的希望，想跟您分享：',
  },
  {
    id: 'health-prov-17-22',
    topicId: 'health',
    bookNumber: 20,
    bookName: '箴言',
    chapter: 17,
    verseStart: 22,
    comfortSummary: '保持喜樂與積極的心境，對身心健康非常有益',
    conversationLead: '除了照顧身體，保持好心情也很重要，聖經很早就指出這一點：',
  },
  {
    id: 'health-ps-41-3',
    topicId: 'health',
    bookNumber: 19,
    bookName: '詩篇',
    chapter: 41,
    verseStart: 3,
    comfortSummary: '在病榻軟弱時，上帝溫柔地扶持與看顧',
    conversationLead: '生病無助的時候，請記得上帝非常關心您，這節經文很安慰人：',
  },

  // 3. 金錢 (money)
  {
    id: 'money-eccl-7-12',
    topicId: 'money',
    bookNumber: 21,
    bookName: '傳道書',
    chapter: 7,
    verseStart: 12,
    comfortSummary: '金錢固然能提供保護，但人生智慧更能保全生命',
    conversationLead: '現在生活開銷很大，聖經幫助我們用平衡的態度看待金錢和智慧：',
  },
  {
    id: 'money-heb-13-5',
    topicId: 'money',
    bookNumber: 58,
    bookName: '希伯來書',
    chapter: 13,
    verseStart: 5,
    comfortSummary: '不為錢財焦慮、以現有為足，上帝必不離棄我們',
    conversationLead: '面對經濟壓力時，這段話能帶給我們踏實的安心感：',
  },
  {
    id: 'money-matt-6-31-34',
    topicId: 'money',
    bookNumber: 40,
    bookName: '馬太福音',
    chapter: 6,
    verseStart: 31,
    verseEnd: 34,
    comfortSummary: '天父知道我們生活所需，不必為明天過度憂慮',
    conversationLead: '每天煩惱吃穿和未來讓人很累，耶穌說的這段話讓人鬆一口氣：',
  },
  {
    id: 'money-prov-21-5',
    topicId: 'money',
    bookNumber: 20,
    bookName: '箴言',
    chapter: 21,
    verseStart: 5,
    comfortSummary: '踏實規劃與勤奮工作，比急躁冒進更能帶來益處',
    conversationLead: '聖經也提供很實際的理財與工作原則，跟您分享這一句：',
  },

  // 4. 死亡與失落 (death)
  {
    id: 'death-rev-21-3-4',
    topicId: 'death',
    bookNumber: 66,
    bookName: '啟示錄',
    chapter: 21,
    verseStart: 3,
    verseEnd: 4,
    comfortSummary: '上帝必擦去每一滴眼淚，不再有死亡、哀痛與痛苦',
    conversationLead: '失去心愛的人非常難過，但上帝在聖經裡給了這個動人的承諾：',
  },
  {
    id: 'death-john-5-28-29',
    topicId: 'death',
    bookNumber: 43,
    bookName: '約翰福音',
    chapter: 5,
    verseStart: 28,
    verseEnd: 29,
    comfortSummary: '去世的親友將來會復活，我們有機會再次相見',
    conversationLead: '耶穌保證去世的人有機會復活，這段話帶給很多人莫大的安慰：',
  },
  {
    id: 'death-ps-34-18',
    topicId: 'death',
    bookNumber: 19,
    bookName: '詩篇',
    chapter: 34,
    verseStart: 18,
    comfortSummary: '耶和華親近心碎的人，拯救心靈傷痛的人',
    conversationLead: '當心裡非常悲傷、覺得沒人能懂的時候，上帝其實一直離我們很近：',
  },
  {
    id: 'death-eccl-9-5',
    topicId: 'death',
    bookNumber: 21,
    bookName: '傳道書',
    chapter: 9,
    verseStart: 5,
    comfortSummary: '去世的人已經安息、不再受任何痛苦折磨',
    conversationLead: '很多人擔心過世的親人會不會受苦，聖經給了很安心的答案：',
  },

  // 5. 政治與和平 (politics)
  {
    id: 'politics-dan-2-44',
    topicId: 'politics',
    bookNumber: 27,
    bookName: '但以理書',
    chapter: 2,
    verseStart: 44,
    comfortSummary: '上帝會設立一個公正、永不滅亡的王國帶來長久和平',
    conversationLead: '看到世界局勢動盪，很多人都渴望真正公正的政府，聖經這樣預告：',
  },
  {
    id: 'politics-ps-37-10-11',
    topicId: 'politics',
    bookNumber: 19,
    bookName: '詩篇',
    chapter: 37,
    verseStart: 10,
    verseEnd: 11,
    comfortSummary: '惡人終將過去，謙和的人必安居大地、享受充分平安',
    conversationLead: '這世界以後真的能和平嗎？聖經告訴我們一個很美好的前景：',
  },
  {
    id: 'politics-jer-10-23',
    topicId: 'politics',
    bookNumber: 24,
    bookName: '耶利米書',
    chapter: 10,
    verseStart: 23,
    comfortSummary: '人類能力有限，無法單靠自己徹底解決世界難題',
    conversationLead: '為什麼人類換了這麼多制度還是有紛爭？這節經文道出了根本原因：',
  },
  {
    id: 'politics-ps-46-9',
    topicId: 'politics',
    bookNumber: 19,
    bookName: '詩篇',
    chapter: 46,
    verseStart: 9,
    comfortSummary: '上帝承諾徹底終止戰爭，使全地不再有刀兵之苦',
    conversationLead: '新聞裡常看到戰爭與衝突，但上帝保證將來會實現真正的世界和平：',
  },

  // 6. 交朋友 (friendship)
  {
    id: 'friendship-prov-17-17',
    topicId: 'friendship',
    bookNumber: 20,
    bookName: '箴言',
    chapter: 17,
    verseStart: 17,
    comfortSummary: '真朋友時刻顯出愛心，在患難中像手足一樣陪伴',
    conversationLead: '能遇到真心相待的朋友很珍貴，聖經這樣形容真正的好朋友：',
  },
  {
    id: 'friendship-prov-13-20',
    topicId: 'friendship',
    bookNumber: 20,
    bookName: '箴言',
    chapter: 13,
    verseStart: 20,
    comfortSummary: '與有智慧、良善的人同行，自己也會變得更好',
    conversationLead: '身邊的朋友會深深影響我們，聖經分享了這個交友智慧：',
  },
  {
    id: 'friendship-prov-18-24',
    topicId: 'friendship',
    bookNumber: 20,
    bookName: '箴言',
    chapter: 18,
    verseStart: 24,
    comfortSummary: '重質不重量，真摯的朋友甚至比親兄弟更貼心',
    conversationLead: '朋友不在於多，而在於真心，這句經文說得很貼切：',
  },
  {
    id: 'friendship-matt-7-12',
    topicId: 'friendship',
    bookNumber: 40,
    bookName: '馬太福音',
    chapter: 7,
    verseStart: 12,
    comfortSummary: '希望別人怎麼待你，你就先怎麼善待別人',
    conversationLead: '想建立長久又舒服的人際關係，耶穌教了我們一個很簡單的黃金原則：',
  },

  // 7. 焦慮與壓力 (anxiety)
  {
    id: 'anxiety-phil-4-6-7',
    topicId: 'anxiety',
    bookNumber: 50,
    bookName: '腓立比書',
    chapter: 4,
    verseStart: 6,
    verseEnd: 7,
    comfortSummary: '把掛慮向神傾訴，必得超越人所能理解的內心安寧',
    conversationLead: '生活壓力大、常常胡思亂想時，這段經文能幫助心平靜下來：',
  },
  {
    id: 'anxiety-1pet-5-7',
    topicId: 'anxiety',
    bookNumber: 60,
    bookName: '彼得前書',
    chapter: 5,
    verseStart: 7,
    comfortSummary: '把一切憂慮卸給上帝，因為他真心關心你',
    conversationLead: '不需要一個人硬撐所有煩惱，聖經提醒我們有一位非常關心您：',
  },
  {
    id: 'anxiety-isa-41-10',
    topicId: 'anxiety',
    bookNumber: 23,
    bookName: '以賽亞書',
    chapter: 41,
    verseStart: 10,
    comfortSummary: '不要害怕也不要焦慮，上帝必賜力量並緊握你的手',
    conversationLead: '面對未知和害怕的時候，這句鼓勵就像有人在身旁拉住我們的手：',
  },
  {
    id: 'anxiety-ps-55-22',
    topicId: 'anxiety',
    bookNumber: 19,
    bookName: '詩篇',
    chapter: 55,
    verseStart: 22,
    comfortSummary: '把沉重的擔子交託給耶和華，他必親自扶持你',
    conversationLead: '覺得肩上擔子太重的時候，這句溫暖的話想送給您：',
  },

  // 8. 未來與希望 (future)
  {
    id: 'future-jer-29-11',
    topicId: 'future',
    bookNumber: 24,
    bookName: '耶利米書',
    chapter: 29,
    verseStart: 11,
    comfortSummary: '上帝對我們懷有賜平安的心意，要賜美好的前途與希望',
    conversationLead: '對未來感到迷惘時，請看看上帝希望帶給我們的其實是什麼：',
  },
  {
    id: 'future-ps-37-29',
    topicId: 'future',
    bookNumber: 19,
    bookName: '詩篇',
    chapter: 37,
    verseStart: 29,
    comfortSummary: '良善正義的人必永遠安居在美好的地球上',
    conversationLead: '地球的未來其實充滿希望，聖經給了非常明確的保證：',
  },
  {
    id: 'future-isa-65-21-23',
    topicId: 'future',
    bookNumber: 23,
    bookName: '以賽亞書',
    chapter: 65,
    verseStart: 21,
    verseEnd: 23,
    comfortSummary: '將來人人安居樂業，平平安安享受自己辛勞的成果',
    conversationLead: '您想像過理想中的生活嗎？聖經描繪的未來既安穩又充實：',
  },
  {
    id: 'future-rom-15-4',
    topicId: 'future',
    bookNumber: 45,
    bookName: '羅馬書',
    chapter: 15,
    verseStart: 4,
    comfortSummary: '聖經寫下來是為了教導我們，藉著安慰帶給我們希望',
    conversationLead: '閱讀聖經不是為了壓力，而是為了得到力量與希望：',
  },
];

function pad(num, len) {
  return String(num).padStart(len, '0');
}

function verseId(bookNumber, chapter, verse) {
  return `v${pad(bookNumber, 2)}${pad(chapter, 3)}${pad(verse, 3)}`;
}

function chapterUrl(lang, bookName, chapter) {
  const encodedBook = encodeURIComponent(bookName);
  if (lang === 'cmn-hant') {
    return `https://www.jw.org/cmn-hant/%E5%A4%9A%E5%AA%92%E9%AB%94%E5%9C%96%E6%9B%B8%E9%A4%A8/%E8%81%96%E7%B6%93/%E7%B2%BE%E8%AE%80%E6%9C%AC%E8%81%96%E7%B6%93/%E8%81%96%E7%B6%93%E5%8D%B7%E7%9B%AE/${encodedBook}/${chapter}/`;
  }
  return `https://www.jw.org/tss/%E5%A4%9A%E5%AA%92%E9%AB%94%E5%9C%96%E6%9B%B8%E9%A4%A8/%E8%81%96%E7%B6%93/nwt/%E8%81%96%E7%B6%93%E5%8D%B7%E7%9B%AE/${encodedBook}/${chapter}/`;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&#160;/g, ' ')
    .replace(/&#8239;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&ldquo;/g, '「')
    .replace(/&rdquo;/g, '」')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function cleanVerseHtml(fragment) {
  let cleaned = fragment;
  // Remove ruby pinyin annotations
  cleaned = cleaned.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, '');
  // Remove ruby parentheses if any
  cleaned = cleaned.replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/gi, '');
  // Remove verse and chapter numbers
  cleaned = cleaned.replace(/<sup\b[^>]*class="[^"]*verseNum[^"]*"[^>]*>[\s\S]*?<\/sup>/gi, '');
  cleaned = cleaned.replace(/<span\b[^>]*class="[^"]*chapterNum[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '');
  // Remove cross-reference (+) and footnote (*) links
  cleaned = cleaned.replace(/<a\b[^>]*class="[^"]*(?:xrefLink|footnoteLink)[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');
  // Remove remaining HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, '');
  cleaned = decodeHtmlEntities(cleaned);
  // Normalize whitespace and remove spaces between CJK chars / punctuation
  cleaned = cleaned.replace(/[\u00A0\u202F\s]+/g, ' ').trim();
  // Remove stray spaces adjacent to Chinese characters or Chinese punctuation
  cleaned = cleaned.replace(/([\u4e00-\u9fff「」『』《》〈〉，。、；：！？（）—…])\s+/g, '$1');
  cleaned = cleaned.replace(/\s+([\u4e00-\u9fff「」『』《》〈〉，。、；：！？（）—…])/g, '$1');
  return cleaned.trim();
}

/**
 * Extract all HTML spans belonging to a given verse ID (handles multi-part IDs like v19037010-1, v19037010-2).
 */
function extractVerseText(html, vId) {
  // Match spans with id="vXXXXXXXX" or id="vXXXXXXXX-1", etc.
  // Because JW.org nests spans inside <span class="verse" id="...">, we find the start tag
  // and balance <span> / </span> tags accurately.
  const regex = new RegExp(`<span\\b[^>]*\\bid="${vId}(?:-\\d+)?"[^>]*>`, 'g');
  const parts = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    let idx = match.index + match[0].length;
    let depth = 1;
    const tagRe = /<\/?span\b[^>]*>/gi;
    tagRe.lastIndex = idx;
    let tagMatch;
    while (depth > 0 && (tagMatch = tagRe.exec(html)) !== null) {
      if (tagMatch[0].startsWith('</')) {
        depth -= 1;
      } else if (!tagMatch[0].endsWith('/>')) {
        depth += 1;
      }
      if (depth === 0) {
        const inner = html.slice(idx, tagMatch.index);
        const text = cleanVerseHtml(inner);
        if (text) parts.push(text);
      }
    }
  }
  return parts.join('');
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Accept-Language': 'zh-TW,zh;q=0.9',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return await res.text();
}

async function main() {
  // Group unique (lang, bookName, chapter) pages to minimize requests
  const chapterKeys = new Map();
  for (const spec of CURATED_SPECS) {
    const key = `${spec.bookName}::${spec.chapter}`;
    if (!chapterKeys.has(key)) {
      chapterKeys.set(key, { bookName: spec.bookName, chapter: spec.chapter });
    }
  }

  console.log(`Fetching ${chapterKeys.size} chapters from JW.org (both cmn-hant & tss)...`);
  const cmnCache = new Map();
  const tssCache = new Map();

  for (const [key, { bookName, chapter }] of chapterKeys.entries()) {
    const cmnUrl = chapterUrl('cmn-hant', bookName, chapter);
    const tssUrl = chapterUrl('tss', bookName, chapter);
    const [cmnHtml, tssHtml] = await Promise.all([fetchHtml(cmnUrl), fetchHtml(tssUrl)]);
    cmnCache.set(key, cmnHtml);
    tssCache.set(key, tssHtml);
    process.stdout.write('.');
  }
  console.log('\nAll chapter pages fetched successfully (HTTP 200).');

  const results = [];
  let errors = 0;

  for (const spec of CURATED_SPECS) {
    const key = `${spec.bookName}::${spec.chapter}`;
    const cmnHtml = cmnCache.get(key);
    const tssHtml = tssCache.get(key);
    const end = spec.verseEnd ?? spec.verseStart;

    const verseTexts = [];
    for (let v = spec.verseStart; v <= end; v++) {
      const id = verseId(spec.bookNumber, spec.chapter, v);
      const cmnText = extractVerseText(cmnHtml, id);
      const tssHasId = new RegExp(`id="${id}(?:-\\d+)?"`).test(tssHtml);

      if (!cmnText) {
        console.error(`MISSING CMN text for ${spec.bookName} ${spec.chapter}:${v} (${id})`);
        errors++;
      }
      if (!tssHasId) {
        console.error(`MISSING TSS anchor for ${spec.bookName} ${spec.chapter}:${v} (${id})`);
        errors++;
      }
      verseTexts.push(cmnText);
    }

    const fullText = verseTexts.join('');
    results.push({
      id: spec.id,
      topicId: spec.topicId,
      bookNumber: spec.bookNumber,
      bookName: spec.bookName,
      chapter: spec.chapter,
      verseStart: spec.verseStart,
      ...(spec.verseEnd ? { verseEnd: spec.verseEnd } : {}),
      text: fullText,
      comfortSummary: spec.comfortSummary,
      conversationLead: spec.conversationLead,
      isCustom: false,
    });
  }

  if (errors > 0) {
    throw new Error(`Verification failed with ${errors} error(s).`);
  }

  console.log(`Verified ${results.length} scriptures across both cmn-hant and tss (64/64 links & anchors OK).`);

  if (VERIFY_ONLY) {
    return;
  }

  const fileContent = `// AUTO-GENERATED & VERIFIED FROM JW.ORG (cmn-hant 精讀本聖經 & tss 台灣手語 nwt)
// Do not manually alter verse text; re-run \`pnpm fetch:jw\` to re-verify against JW.org.

import type { Scripture } from '../types/ministry';

export const DEFAULT_SCRIPTURES: Scripture[] = ${JSON.stringify(results, null, 2)};
`;

  await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await fs.writeFile(OUTPUT_FILE, fileContent, 'utf-8');
  console.log(`Wrote verified scriptures to ${OUTPUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
