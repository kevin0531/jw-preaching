import type { SearchPrompt } from '../types/ministry';

export const DEFAULT_GREETING_MESSAGE =
  '您好，我是聽障人士，很高興認識您。請問您最近最關心哪方面的話題？請直接點選下方卡片：';

export const DEFAULT_SEARCH_PROMPTS: SearchPrompt[] = [
  {
    id: 'search-building',
    title: '這棟大樓／社區',
    audience: '管理員、保全、社區住戶',
    message:
      '您好，我是聽障人士（聾人）。我們提供免費的台灣手語影片與生活鼓勵資訊，請問這棟大樓或這個社區裡，有沒有聽障（聾人）住戶呢？如果您不方便透露個資，也可以幫我們轉交網站資訊給他們，謝謝您！',
    followUpHint: '適合在社區大廳、管理室或電梯口禮貌詢問',
    iconName: 'Building2',
  },
  {
    id: 'search-nearby',
    title: '附近有沒有聾人',
    audience: '鄰居、街頭路人、公園民眾',
    message:
      '您好，打擾了！我是聽障人士，正在尋找住在這一帶的聽障朋友（聾人），想與他們分享免費的台灣手語鼓勵影片。請問您在這附近，有認識或遇過聽障人士，或是家裡有使用台灣手語的朋友嗎？',
    followUpHint: '適合挨家挨戶或在巷弄、公園遇見鄰居時使用',
    iconName: 'MapPin',
  },
  {
    id: 'search-shop',
    title: '店家／市場詢問',
    audience: '店家老闆、店員、攤販',
    message:
      '您好，我是聽障人士（聾人）。請問平常來店裡消費的客人，或這條街上的鄰居當中，有沒有聽障朋友呢？我們有免費的台灣手語聖經與生活影片可以分享，若您認識他們，非常感謝您的幫忙！',
    followUpHint: '適合向早餐店、超商、理髮店、傳統市場攤商打聽',
    iconName: 'Store',
  },
  {
    id: 'search-community',
    title: '里辦公室／社區中心',
    audience: '里長、幹事、社工、志工',
    message:
      '您好，我是聽障人士。我們有一個完全免費的台灣手語官方網站（JW.ORG），提供家庭、健康與生活鼓勵的手語影片。請問這個里或社區中心有沒有聽障居民，方便向他們介紹這項免費資源嗎？',
    followUpHint: '適合拜訪里辦公室、關懷據點或社區活動中心',
    iconName: 'Landmark',
  },
];

export const THANK_YOU_MESSAGES = {
  unknown: {
    heading: '非常謝謝您的幫忙！',
    body: '沒關係的，謝謝您撥空看我的訊息。祝您今天平安順利！',
  },
  handover: {
    heading: '太感謝您願意協助轉交！',
    body: '您可以直接掃描下方 QR Code 或拍下畫面，把這個免費的台灣手語網站分享給您的聽障親友。',
  },
};
