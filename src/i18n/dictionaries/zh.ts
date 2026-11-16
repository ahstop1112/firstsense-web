import type { Dictionary } from "./en";

const zh = {
  nav: {
    home: "首頁",
    services: "服務",
    portfolio: "作品集",
    about: "關於我們",
    contact: "聯絡我們",
    skipToContent: "跳至主要內容",
    menu: "選單",
    languageSwitcher: "切換語言",
  },
  portfolio: {
    heading: "作品集",
    intro: "印刷、活動製作及數碼項目精選。",
    all: "全部",
    viewProject: "查看項目",
    viewAll: "查看全部",
    empty: "暫未有作品。",
    projectCount: (n: number) => `${n} 個項目`,
  },
  project: {
    client: "客戶",
    year: "年份",
    category: "類別",
    specs: "規格",
    date: "日期",
    venue: "場地",
    highlights: "重點",
    watchVideo: "觀看影片",
    platform: "平台",
    deliverables: "交付項目",
    visitSite: "瀏覽網站",
    gallery: "相集",
    related: "同類作品",
  },
  contact: {
    phone: "電話",
    whatsapp: "WhatsApp",
    email: "電郵",
    address: "地址",
    hours: "辦公時間",
  },
  footer: {
    rights: (year: number, name: string) => `© ${year} ${name} 版權所有`,
  },
  notFound: {
    heading: "找不到頁面",
    body: "你要找的頁面不存在或已移除。",
    back: "返回首頁",
  },
  breadcrumb: "導覽路徑",
} satisfies Dictionary;

export default zh;
