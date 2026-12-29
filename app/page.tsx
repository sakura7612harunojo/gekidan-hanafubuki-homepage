export const metadata: Metadata = {
  title: { absolute: "劇団花吹雪｜桜春之丞｜大衆演劇 公式サイト" },
  description: "劇団花吹雪の公式サイト。座長 桜春之丞を中心に、公演予定・劇団員・お知らせ・写真など最新情報をご案内します。",
  alternates: { canonical: "/" },
  openGraph: { type:"website", locale:"ja_JP", url:"/", siteName:"劇団花吹雪", title:"劇団花吹雪 公式サイト｜大衆演劇｜桜春之丞", description:"劇団花吹雪の公式サイト。大衆演劇の公演予定、本日の演目、劇団員、芝居・舞踊演目、お知らせを掲載しています。座長 桜春之丞。", images:[{url:"/opengraph-image",width:1200,height:630,alt:"劇団花吹雪"}] },
  twitter: { card:"summary_large_image", title:"劇団花吹雪 公式サイト｜大衆演劇｜桜春之丞", description:"劇団花吹雪の公式サイト。大衆演劇の公演予定、本日の演目、劇団員、芝居・舞踊演目、お知らせを掲載しています。座長 桜春之丞。", images:["/opengraph-image"] },
};

import type { Metadata } from "next";
import { connection } from "next/server";
import { Header } from "@/components/Header";
import { PerformanceCard, type Performance } from "@/components/PerformanceCard";
import { createClient as createPublicSupabaseClient } from "@supabase/supabase-js";
import { getJapanDateParts, formatNewsDate, getFeaturedVenueMonth } from "@/lib/date";

import { NextPerformanceNotice } from "@/components/NextPerformanceNotice";
import {
  CastHeadingSignature,
  HeroTitleMark,
} from "@/components/PublicBrandImages";
import { PublicResponsiveImage } from "@/components/PublicResponsiveImage";
import { PERFORMANCE_VENUES } from "@/lib/performance-venues";
import { getPerformanceVenueForMonth } from "@/lib/performance-venue-cms";
export const revalidate = 300;

// HANABUKI_MONTHLY_VENUE_HELPERS
type VenueInfoEntry = {
  label: string;
  value: string;
};

function venueFieldLabel(key: string) {
  const normalized = key.toLowerCase().replace(/[_\-\s]/g, "");

  if (normalized.includes("url") || normalized.includes("website") || normalized.includes("maplink")) return null;
  if (normalized === "name" || normalized === "title" || normalized.includes("venuename")) return "公演先";
  if (normalized.includes("address")) return "住所";
  if (normalized.includes("reserv")) return "観劇予約";
  if (normalized.includes("phone") || normalized.includes("tel")) return "電話";
  if (normalized.includes("access")) return "アクセス";
  if (normalized.includes("time") || normalized.includes("hour") || normalized.includes("schedule")) return "公演時間";
  if (normalized.includes("guide") || normalized.includes("notice") || normalized.includes("highlight")) return "今月のご案内";
  if (normalized === "day" || normalized.includes("lunch") || normalized.includes("noon")) return "昼";
  if (normalized === "night" || normalized.includes("evening")) return "夜";

  return null;
}

function venueFieldValue(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }

  if (Array.isArray(value)) {
    const lines = value
      .map((item) => venueFieldValue(item))
      .filter((item): item is string => Boolean(item));
    return lines.length > 0 ? lines.join("\n") : null;
  }

  if (value && typeof value === "object") {
    const lines = Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => {
        const formatted = venueFieldValue(nested);
        if (!formatted) return null;
        const nestedLabel = venueFieldLabel(key);
        return nestedLabel ? `${nestedLabel}：${formatted}` : formatted;
      })
      .filter((item): item is string => Boolean(item));
    return lines.length > 0 ? lines.join("\n") : null;
  }

  return null;
}

function getVenueInfoEntries(venue: unknown): VenueInfoEntry[] {
  if (!venue || typeof venue !== "object") return [];

  const seen = new Set<string>();

  return Object.entries(venue as Record<string, unknown>)
    .map(([key, value]) => {
      const label = venueFieldLabel(key);
      const formatted = venueFieldValue(value);
      return label && formatted ? { label, value: formatted } : null;
    })
    .filter((entry): entry is VenueInfoEntry => Boolean(entry))
    .filter((entry) => {
      if (seen.has(entry.label)) return false;
      seen.add(entry.label);
      return true;
    });
}

const AUGUST_2026_TODAY_FALLBACK = {
  "2026-08-21": {
    id: "fallback-today-0821",
    performance_date: "2026-08-21",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: null,
    play_title: "江戸の十手風",
    last_show_title: "月影舞華",
  },
  "2026-08-22": {
    id: "fallback-today-0822",
    performance_date: "2026-08-22",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: null,
    play_title: "昼：恩愛二つ星／夜：刺青奇遇",
    last_show_title: "シャナナ",
  },
  "2026-08-23": {
    id: "fallback-today-0823",
    performance_date: "2026-08-23",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: "花吹雪祭り",
    play_title: "昼：神奈川水滸伝／夜：三人吉三",
    last_show_title: "ジパングの風",
  },
  "2026-08-24": {
    id: "fallback-today-0824",
    performance_date: "2026-08-24",
    venue_name: "三吉演芸場",
    session_type: "休演",
    event_name: "休演日",
    play_title: null,
    last_show_title: null,
  },
  "2026-08-25": {
    id: "fallback-today-0825",
    performance_date: "2026-08-25",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: null,
    play_title: "雪の夜話",
    last_show_title: "権八小紫",
  },
  "2026-08-26": {
    id: "fallback-today-0826",
    performance_date: "2026-08-26",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: null,
    play_title: "故郷の峠",
    last_show_title: "伊達政宗",
  },
  "2026-08-27": {
    id: "fallback-today-0827",
    performance_date: "2026-08-27",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: "TAILCOAT × GEISHA",
    play_title: "下北の弥太郎",
    last_show_title: "HANABI",
  },
  "2026-08-28": {
    id: "fallback-today-0828",
    performance_date: "2026-08-28",
    venue_name: "三吉演芸場",
    session_type: "昼・夜",
    event_name: null,
    play_title: "恋貫き候",
    last_show_title: "飛行艇",
  },
  "2026-08-29": {
    id: "fallback-today-0829",
    performance_date: "2026-08-29",
    venue_name: "三吉演芸場",
    session_type: "昼一回",
    event_name: "関東大千穐楽",
    play_title: "流転兄弟花道",
    last_show_title: "アミーゴ",
  },
} as unknown as Record<string, Performance>;

function getCastRoleRank(roleName: string | null | undefined) {
  const role = roleName ?? "";
  if (role.includes("座長")) return 0;
  if (role.includes("花形")) return 1;
  if (role.includes("劇団員")) return 2;
  if (role.includes("サポート")) return 3;
  if (role.includes("裏方")) return 4;
  return 99;
}

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "PerformingGroup",
  name: "劇団花吹雪",
  url: "https://www.gekidan-hanafubuki.com/",
  member: {
    "@type": "Person",
    name: "桜春之丞",
    jobTitle: "座長",
    url: "https://www.gekidan-hanafubuki.com/cast",
  },
};

function getSpecialEventTitle(eventName: string | null) {
  return (eventName ?? "")
    .split(/[／/\n]+/)
    .map((part) => part.trim())
    .filter((part) => /祭|誕生日|正月|記念|周年|イベント|レビュー/.test(part) && !/^ゲスト[：:]/.test(part))
    .join("／");
}

function getNextMonthStart(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 10);
}

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "long", day: "numeric", weekday: "short", timeZone: "Asia/Tokyo",
  }).format(new Date(date + "T00:00:00+09:00"));
}

export default async function HomePage() {
  const supabase = createPublicSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
  // Do not serve a pre-rendered membership notice across midnight in Japan.
  await connection();
  const today = getJapanDateParts();
  const currentMonth = today.iso.slice(0, 7);

  const [{ data: todayData }, { data: upcomingData }, { data: members }, { data: newsData }, { data: galleryData }, currentMonthVenue] = await Promise.all([
    supabase
      .from("performances")
      .select("id,performance_date,venue_name,session_type,event_name,play_title,last_show_title,night_show_title")
      .eq("is_public", true)
      .eq("performance_date", today.iso)
      .maybeSingle(),
    supabase
      .from("performances")
      .select("id,performance_date,venue_name,session_type,event_name,play_title,last_show_title,night_show_title")
      .eq("is_public", true)
      .gt("performance_date", today.iso)
      .order("performance_date")
      .limit(5),
    supabase.from("members").select("id,role_name,stage_name,profile,photo_path").eq("is_public", true).order("sort_order"),
    supabase
      .from("news")
      .select("id,category,title,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("gallery")
      .select("id,title,storage_path,created_at")
      .eq("is_public", true)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(6),
    getPerformanceVenueForMonth(currentMonth, supabase),
  ]);

  const todayPerformance =
    (todayData as Performance | null) ??
    AUGUST_2026_TODAY_FALLBACK[today.iso] ??
    null;
  const upcoming =
    upcomingData && upcomingData.length > 0
      ? (upcomingData as Performance[])
      : Object.values(AUGUST_2026_TODAY_FALLBACK)
          .filter((performance) => performance.performance_date > today.iso)
          .sort((a, b) => a.performance_date.localeCompare(b.performance_date))
          .slice(0, 5);
  const venueMonth = getFeaturedVenueMonth(today.iso, Boolean(todayPerformance), upcoming[0]?.performance_date);
  const currentVenue = venueMonth === currentMonth
    ? currentMonthVenue
    : await getPerformanceVenueForMonth(venueMonth, supabase);
  const currentVenueEntries = getVenueInfoEntries(currentVenue);

  const { data: eventData } = await supabase
    .from("performances")
    .select("id,performance_date,venue_name,session_type,event_name,last_show_title")
    .eq("is_public", true)
    .gte("performance_date", venueMonth + "-01")
    .gte("performance_date", today.iso)
    .lt("performance_date", getNextMonthStart(venueMonth))
    .neq("session_type", "休演")
    .not("event_name", "is", null)
    .order("performance_date");
  const specialEvents = (eventData ?? [])
    .map((performance) => ({ ...performance, eventTitle: getSpecialEventTitle(performance.event_name) }))
    .filter((performance) => performance.eventTitle.length > 0);

  const castMembers = (
    (members && members.length > 0)
      ? members
      : [
          {
            id: "fallback-harunojo",
            role_name: "劇団花吹雪 座長",
            stage_name: "桜春之丞",
            profile: "劇団花吹雪 座長",
            photo_path: null,
          },
        ]
  )
    .slice()
    .sort((a, b) => getCastRoleRank(a.role_name) - getCastRoleRank(b.role_name));

  const featuredMember =
    castMembers.find((member) => member.stage_name === "桜春之丞") ?? castMembers[0];

  const otherMembers = castMembers.filter(
    (member) => member.id !== featuredMember?.id,
  );

  const renderMemberCard = (
    member: (typeof castMembers)[number],
    featured = false,
  ) => (
    <article
      className={`card member-card${featured ? " member-card-featured" : ""}`}
      key={member.id}
    >
      {member.photo_path ? (
        <PublicResponsiveImage
          src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/gallery/${member.photo_path}`}
          alt={`${member.stage_name}の写真`}
          variant="member"
        />
      ) : null}
      <small>{member.role_name}</small>
      <h3>{member.stage_name}</h3>
      {member.profile && member.profile !== "プロフィール準備中" && (
        <p>{member.profile}</p>
      )}
    </article>
  );


  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <main>
        <section className="hero">
          <div className="hero-content">
            <p>GEKIDAN HANAFUBUKI</p>
            <div className="hero-title-with-mark">
              <h1>劇団花吹雪</h1>
              <HeroTitleMark />
            </div>
            <p className="lead">劇団花吹雪の公式サイト。座長 桜春之丞を中心に、華やかな舞踊と人の情を描く芝居をお届けします。</p>
            <div className="actions">
              <a className="btn primary" href="#today">本日の公演</a>
              <a className="btn" href="/performances">公演予定</a>
              <a className="btn" href="#events">イベント情報</a>
            </div>
          </div>
        </section>

        <section className="section today-section" id="today">
          <div className="section-heading">
            <div>
              <p className="eyebrow">TODAY&apos;S STAGE</p>
              <h2>本日の公演</h2>
            </div>
            <time className="today-date" dateTime={today.iso}>{today.month}月{today.day}日</time>
          </div>
          {todayPerformance ? (
            <PerformanceCard performance={todayPerformance} featured />
          ) : (
            <div className="empty-state">本日の公演情報はまだ登録されていません。
              <NextPerformanceNotice performance={upcoming[0]} />
            </div>
          )}
                    <div
              data-hanabuki-public-notice
              style={{
                marginTop: "18px",
                padding: "14px 16px",
                border: "1px solid #ead8dc",
                background: "rgba(255,255,255,0.68)",
                color: "#72545b",
                fontSize: "13px",
                lineHeight: 1.8,
              }}
            >
              <div>※演目・出演者・公演内容は、都合により予告なく変更となる場合がございます。</div>
              <div>※終演時間は公演内容により異なります。</div>
            </div>
</section>

        <section className="section" id="events">
          <div className="section-heading">
            <div>
              <p className="eyebrow">EVENTS</p>
              <h2>イベント情報</h2>
              <p>{Number(venueMonth.slice(0, 4))}年{Number(venueMonth.slice(5))}月</p>
            </div>
            <a className="text-link" href={`/performances#month-${venueMonth}`}>月間予定を見る →</a>
          </div>
          {specialEvents.length > 0 ? (
            <div className="grid">
              {specialEvents.map((event) => (
                <article className="card" key={event.id}>
                  <time dateTime={event.performance_date}>{formatEventDate(event.performance_date)}</time>
                  <h3>{event.eventTitle}</h3>
                  {event.eventTitle.includes("七日正月") && event.last_show_title ? (
                    <p>{event.last_show_title}</p>
                  ) : null}
                  <p>{event.venue_name}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">イベント情報は決まり次第お知らせします。</div>
          )}
        </section>

        <section className="section" id="monthly-venue">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{venueMonth === currentMonth ? "THIS MONTH" : "NEXT VENUE"}</p>
              <h2>{venueMonth === currentMonth ? "今月の公演情報" : "次回の公演情報"}</h2>
            </div>
            <a className="text-link" href={`/performances#month-${venueMonth}`}>月間予定を見る →</a>
          </div>

          {currentVenueEntries.length > 0 ? (
            <div
              style={{
                border: "1px solid #5b4720",
                background: "#13110e",
                padding: "24px",
              }}
            >
              <div style={{ display: "grid", gap: "0" }}>
                {currentVenueEntries.map((entry) => (
                  <div
                    key={entry.label}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "120px minmax(0, 1fr)",
                      gap: "16px",
                      padding: "12px 0",
                      borderBottom: "1px solid #302b24",
                    }}
                  >
                    <span style={{ color: "#aaa29a", fontSize: "13px" }}>{entry.label}</span>
                    <strong style={{ color: "#f2dfac", whiteSpace: "pre-line", lineHeight: 1.7 }}>{entry.value}</strong>
                  </div>
                ))}
              </div>

              {(currentVenue.websiteUrl || currentVenue.mapUrl) ? (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginTop: "20px",
                    paddingTop: "20px",
                    borderTop: "1px solid #302b24",
                  }}
                >
                  {currentVenue.websiteUrl ? (
                    <a
                      href={currentVenue.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "44px",
                        padding: "0 18px",
                        border: "1px solid #c79c38",
                        color: "#f2dfac",
                        textDecoration: "none",
                        fontWeight: 700,
                      }}
                    >
                      公式サイト
                    </a>
                  ) : null}

                  {currentVenue.mapUrl ? (
                    <a
                      href={currentVenue.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "44px",
                        padding: "0 18px",
                        border: "1px solid #c79c38",
                        color: "#f2dfac",
                        textDecoration: "none",
                        fontWeight: 700,
                      }}
                    >
                      地図を見る
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="empty-state">
              会場情報は公演予定ページでご案内しています。
            </div>
          )}
        </section>



      <section className="section" id="member-links">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MEMBERS & FAN CLUB</p>
            <h2>会員・ファンクラブ</h2>
          </div>
        </div>

        <div className="actions">
          {today.year < 2027 && (
            <>
              <a
                className="btn primary"
                href="https://select-type.com/member/login/?mi=kugQA_2_3CY&w_flg=0"
                target="_blank"
                rel="noopener noreferrer"
              >
                会員限定予約
              </a>
              <a
                className="btn"
                href="https://gekidanhanafubuki.amebaownd.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                劇団花吹雪ファンクラブ
              </a>
            </>
          )}
          <a
            className={today.year < 2027 ? "btn" : "btn primary"}
            href="https://sites.google.com/view/gekidanhanafubuki/%E3%83%9B%E3%83%BC%E3%83%A0?authuser=0"
            target="_blank"
            rel="noopener noreferrer"
          >
            {today.year < 2027 ? "2027年からの予約・友の会はこちら" : "予約・友の会はこちら"}
          </a>
        </div>
      </section>

      <section className="section" id="news">
        <div className="section-heading">
          <div>
            <p className="eyebrow">NEWS</p>
            <h2>お知らせ</h2>
          </div>
          <a className="btn" href="/news">お知らせ一覧を見る</a>
        </div>

        {(newsData ?? []).length > 0 ? (
          <div className="grid">
            {(newsData ?? []).map((item) => (
              <article className="card" key={item.id}>
                <small>{item.category || "お知らせ"}</small>
                <h3>{item.title}</h3>
                {item.published_at ? (
                  <p>{formatNewsDate(item.published_at)}</p>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>現在、お知らせはありません。</p>
          </div>
        )}
      </section>

      <section className="section" id="hanabuki-today">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HANABUKI GALLERY</p>
            <h2>花吹雪ギャラリー</h2>
          </div>
        </div>
        {(galleryData ?? []).length > 0 ? (
          <div className="hanabuki-gallery-grid">
            {(galleryData ?? []).map((photo) => (
              <article className="hanabuki-gallery-card" key={photo.id}>
                <PublicResponsiveImage
                  src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/gallery/${photo.storage_path}`}
                  alt={photo.title || "投稿写真"}
                  variant="gallery"
                />
                </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
              <strong>舞台写真</strong>
              <p>舞台写真は順次掲載しています。</p>
            </div>
        )}
      </section>

      <section className="section upcoming-section" id="schedule">
          <div className="section-heading">
            <div>
              <p className="eyebrow">UPCOMING STAGES</p>
              <h2>近日の公演</h2>
            </div>
            <a className="text-link" href="/performances">月間予定を見る →</a>
          </div>
          {upcoming.length > 0 ? (
            <div className="performance-grid upcoming-grid">
              {upcoming.map((performance) => (
                <PerformanceCard key={performance.id} performance={performance} />
              ))}
            </div>
          ) : (
            <div className="empty-state">近日の公演情報はまだ登録されていません。</div>
          )}
        </section>

        <section className="section" id="cast">
          <p className="eyebrow">CAST</p>
          <div className="cast-heading-with-signature">
              <h2>劇団員紹介</h2>
              <CastHeadingSignature />
            </div>
          <div className="members-layout">
          {featuredMember ? renderMemberCard(featuredMember, true) : null}
          <div className="members-rest-grid">
            {otherMembers.map((member) => renderMemberCard(member))}
          </div>
        </div>
        </section>

</main>
    </>
  );
}
