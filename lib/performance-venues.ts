export type PerformanceVenueInfo = {
  month: string;
  name: string;
  address: string;
  tel?: string;
  reservationTel?: string;
  access?: string;
  schedule?: string[];
  scheduleOverride?: string[];
  specialDates?: string[];
  admissionFees?: string[];
  websiteUrl?: string;
  mapUrl?: string;
};

export const PERFORMANCE_VENUES:
  Record<string, PerformanceVenueInfo> = {
  "2026-09": {
    month: "2026-09",
    name: "天然温泉 おふろcafé 湯守座",
    address: "三重県四日市市生桑町311番地",
    tel: "059-332-2611",
    reservationTel: "059-332-0489\n公演日の10日前から受付。",
    access:
      "近鉄四日市駅からアクセス。",
    schedule: [
      "昼の部 12:30〜15:00",
      "夜の部 19:00〜20:00",
    ],
    specialDates: [
      "9月1日（火） 初日",
      "9月16日（水） 休演",
      "9月27日（日） 千穐楽（第三部）",
    ],
    websiteUrl:
      "https://ofurocafe-yumoriza.com/",
    mapUrl:
      "https://share.google/yYstmq75530m9PssN",
  },

  "2026-10": {
    month: "2026-10",
    name: "羅い舞座 京橋劇場",
    address:
      "大阪府大阪市都島区東野田町1-6-22 KiKi京橋5F",
    tel: "06-6355-0481",
    access:
      "京阪京橋駅片町口・Osaka Metro京橋駅1号出口から徒歩約1分。JR京橋駅北口から徒歩約5分。",
    schedule: [
      "通常 昼の部 12:00〜",
      "通常 夜の部 17:00〜",
    ],
    specialDates: [
      "10月1日（木） 初日",
      "10月10日〜15日 神山大和ゲスト",
      "10月19日（月） 昼一回",
      "10月20日（火） 休演",
      "10月29日（木） 昼一回",
      "10月30日（金） 千穐楽・昼一回",
    ],
    mapUrl:
      "https://share.google/DzvRiyh0YUyeZu90o",
  },

  "2026-11": {
    month: "2026-11",
    name: "後楽座",
    address:
      "岡山県岡山市北区田町2-2-1",
    tel: "086-237-1481",
    access:
      "岡山電気軌道「田町駅」から徒歩約1分。JR岡山駅から徒歩約12分。",
    schedule: [
      "通常 昼の部 12:30〜",
      "通常 夜の部 17:30〜",
    ],
    scheduleOverride: [
      "昼の部 開場 11:30／開演 12:30",
      "夜の部 開場 17:00／開演 17:30",
    ],
    admissionFees: [
      "大人 2,100円",
      "シルバー割引 1,800円（65才〜）",
      "障害者割引 1,400円",
      "前売券 1,600円",
      "小人（4才〜）1,000円",
      "ショー割引 1,000円",
      "招待券（劇場にて配布）",
      "サービスDAY（一律）1,200円",
    ],
    specialDates: [
      "11月1日（日） 初日",
      "11月6日 サービスDAY",
      "11月17日 サービスDAY",
      "11月18日（水） 昼一回",
      "11月19日（木） 休演",
      "11月20日（金） 休演",
      "11月28日（土） 千穐楽・昼一回",
    ],
    mapUrl:
      "https://share.google/7SsS0p0GhH7YylkhC",
  },

  "2026-12": {
    month: "2026-12",
    name: "しおはまの湯 四国健康村",
    address:
      "香川県綾歌郡宇多津町浜一番丁6番地10",
    tel: "0877-49-2600",
    schedule: [
      "昼：芝居 13:30〜14:30",
      "昼：歌謡舞踊ショー 14:40〜15:40",
      "夜：曜日により開演時間が異なります",
    ],
    websiteUrl:
      "https://shikoku-kenkomura.com/",
  },
  "2027-01": {
    month: "2027-01",
    name: "瀬戸大橋温泉「やま幸」",
    address: "岡山県倉敷市下庄140-1",
    tel: "086-462-1126",
    access:
      "岡山駅からバスで約40分、倉敷駅から約30分。瀬戸大橋温泉前バス停から徒歩約1分。",
    schedule: [
      "月〜土 昼の部 13:00〜15:30",
      "月〜木・土 夜の部 19:00〜20:00",
      "金曜 夜の部休演",
      "日・祝 夜の部 18:30〜21:00",
    ],
    websiteUrl:
      "https://s-yamakou.co.jp/",
  },

  "2027-02": {
    month: "2027-02",
    name: "ホテル龍登園",
    address: "佐賀県佐賀市大和町大字梅野120",
    tel: "0952-62-3111",
    access:
      "佐賀駅からバス・タクシー等でアクセス。最寄りバス停はユースピア入口。",
    websiteUrl:
      "https://www.ryutouen.co.jp/",
  },

  "2027-03": {
    month: "2027-03",
    name: "スーパー銭湯 ゆ〜ぽっぽ",
    address: "広島県広島市安佐北区口田南1丁目5-13",
    tel: "082-841-1126",
    access:
      "JR芸備線「安芸矢口駅」から徒歩約15分。上小田バス停から徒歩約5分。",
    schedule: [
      "昼の部 12:30開演",
      "夜の部 17:30開演",
    ],
    specialDates: [
      "3月1日　初日",
      "3月10日・24日・25日　休演",
      "3月28日　千穐楽（昼の部のみ）",
      "基本、平日・日曜日は昼一回＋追加ショー",
      "土曜日のみ昼夜公演",
    ],
    websiteUrl: "https://www.yu-poppo.com/",
  },

};
