import { writeFileSync, mkdirSync } from "node:fs";
import { renderToStaticMarkup as html } from "react-dom/server";
import {
  House,
  BookOpen,
  Newspaper,
  Gamepad2,
  Compass,
  PanelLeft,
  PanelRight,
  Bookmark,
  ChartNoAxesColumn,
  Menu,
  ArrowRight,
} from "lucide-react";
import { GameCover } from "../src/design-system/GameCover";
const base = "https://eduhub.rayneops.dev",
  urls = [];
const games = [
  [
    "campus-kiosk",
    "Campus Kiosk",
    "Run a campus shop for seven days. Set prices, restock water and see your cash and customer trust change after each decision.",
  ],
  [
    "the-governor",
    "The Governor",
    "Run a region. Allocate public funds, respond to crises and decide when to repay debt.",
  ],
  [
    "the-dilemma",
    "The Dilemma",
    "Explore game theory through repeated decisions to cooperate or compete.",
  ],
  [
    "logic-grid",
    "Logic Grid",
    "Use clues to rule out impossible combinations and solve a mystery.",
  ],
  [
    "memory-matrix",
    "Memory Matrix",
    "Watch a pattern appear, then recreate the sequence from memory.",
  ],
];
const texts = [
  [
    "learn",
    "cash-flow",
    "Why can a profitable shop run out of cash?",
    "Cash flow measures money entering and leaving a business. Profit counts the cost of the goods sold, while cash also pays for stock still on the shelf.",
    "You start with ₦6,000 and buy 20 bottles at ₦150. You sell 12 at ₦300 and pay ₦400 rent. Sales are ₦3,600. Subtract the ₦1,800 cost of the 12 sold and rent. Your profit is ₦1,400.",
    "Your cash only grew by ₦200. The other ₦1,200 sits in eight bottles. Buy more stock just before a quiet day and your cash can fall even when each sale earns money.",
    "How much cash would you have if only ten bottles sold?",
    "₦5,600. You paid ₦3,000 for stock and ₦400 rent, then received ₦3,000.",
  ],
  [
    "learn",
    "game-theory",
    "When does cooperation pay?",
    "Game theory studies choices whose outcomes also depend on what other people do. A promise to cooperate becomes more credible when the same people will meet again.",
    "Two campus shops share a delivery. If both help, each saves ₦500. If one leaves the work to the other, the one who skips saves ₦800 and the helper loses ₦200. If neither helps, both save nothing.",
    "For a single delivery, skipping looks better whichever choice the other shop makes. But if a partner stops cooperating after being let down, skipping today can end a valuable arrangement.",
    "Compare two shared deliveries with skipping once and losing the next delivery.",
    "Sharing twice saves ₦1,000. Skipping once saves ₦800. The extra ₦200 depends on both shops following through.",
  ],
  [
    "articles",
    "selection",
    "Who is missing from the survey?",
    "Selection bias happens when the people you hear from differ in a relevant way from the people you want to understand.",
    "A student union asks library visitors if opening hours work. Almost everyone says yes. Students whose classes finish after closing time rarely enter the building, so they have little chance of being asked.",
    "Interviewing another hundred people at the same desk will still miss them. Ask in evening classes and at the hostel too. Record where each reply came from before comparing the groups.",
    "Would a poll on the library Wi-Fi solve this?",
    "It would still favour visitors. Use a channel that reaches people who cannot visit.",
  ],
  [
    "articles",
    "trade",
    "Why does a border delay change food prices?",
    "A border delay can increase the cost of each saleable item when food spoils during transit. How much buyers pay depends partly on their alternatives.",
    "Imagine a trader paying ₦100,000 to buy and transport 100 crates. The cost per crate is ₦1,000. If a delay spoils 20, the same cost must be recovered across 80 crates.",
    "The new break-even price is ₦1,250 per crate. If nearby farms sell for ₦1,100, a trader may have to absorb some loss. A delay does not automatically mean a 25% rise at the market.",
    "What would you check before blaming a price rise on the border?",
    "Compare affected routes with unaffected ones, and check harvest dates, fuel prices and the availability of substitutes.",
  ],
];
const programs = [
  [
    "Stipendium Hungaricum",
    "Scholarships · Study in Hungary",
    "2027–28 application deadline · 15 January 2027 at 2 pm Lagos time. Check eligible study programmes and your sending partner’s nomination requirements.",
    "https://stipendiumhungaricum.hu/news/apply-for-the-2027-2028-stipendium-hungaricum-scholarship-programme/",
  ],
  [
    "MTN Foundation Scholarships",
    "Nigerian public tertiary students",
    "Check the category for your course, study level or disability eligibility.",
    "https://www.mtn.ng/scholarships/",
  ],
  [
    "UNICEF Internships",
    "Students and recent graduates · 18+",
    "Check each vacancy for location, language and application dates.",
    "https://www.unicef.org/careers/internships",
  ],
  [
    "Hult Prize",
    "Student founders",
    "Build a business that tackles a social problem and enter the annual competition.",
    "https://www.hultprize.org/",
  ],
  [
    "Diamond Challenge",
    "Secondary school students",
    "2027 venture competition submission deadline · 14 January 2027 at 11 pm Lagos time. Review the team rules before submitting.",
    "https://diamondchallenge.org/competition/",
  ],
  [
    "Chevening Nigeria",
    "Postgraduate study · 2027–28 closed",
    "Read the UK scholarship requirements before the next call.",
    "https://www.chevening.org/scholarship/nigeria/",
  ],
];
const nav = [
  ["home", "My hub", House],
  ["learn", "Learn", BookOpen],
  ["articles", "Articles", Newspaper],
  ["play", "Arcade", Gamepad2],
  ["discover", "Opportunities", Compass],
];
const logo = (
  <a href="/" className="logo" aria-label="RayneOps EduHub">
    <img width="32" height="32" src="/brand.svg" alt="" />
    <span>
      RayneOps <em>EduHub</em>
    </span>
  </a>
);
const go = (to, label, secondary = false) => (
  <a className={"btn " + (secondary ? "alt" : "")} href={to}>
    {label} <ArrowRight size={17} />
  </a>
);
const gameCards = (
  <div className="cards">
    {games.map(([id, name, d]) => (
      <a className="panel" key={id} href={"/play/" + id}>
        {id === "campus-kiosk" ? (
          <img src="/shop.svg" alt="" />
        ) : (
          <GameCover game={id} />
        )}
        <div className="pad">
          <h3>{name} →</h3>
          <p>{d}</p>
        </div>
      </a>
    ))}
  </div>
);
const reading = (kind) => (
  <div className="cards">
    {texts
      .filter((x) => !kind || x[0] === kind)
      .map(([c, id, name, d]) => (
        <a className="panel pad" key={id} href={"/" + c + "/" + id}>
          <small>{c === "learn" ? "Short lesson" : "Article"}</small>
          <h3>{name}</h3>
          <p>{d}</p>
          <b>Read →</b>
        </a>
      ))}
  </div>
);
const listings = (
  <div>
    {programs.map(([name, who, desc, url]) => (
      <a key={name} className="row" href={url}>
        <div>
          <small>{who}</small>
          <h3>{name}</h3>
          <p>{desc}</p>
        </div>
        <ArrowRight />
      </a>
    ))}
  </div>
);
function page(path, title, desc, content, script = "", type = "WebPage") {
  const front = path === "/",
    url = base + path,
    hidden = ["/home", "/404"].includes(path);
  if (!hidden) urls.push(url);
  const schema = {
    "@context": "https://schema.org",
    "@type": type,
    ...(type === "VideoGame"
      ? {
          gamePlatform: "Web browser",
          isAccessibleForFree: true,
          playMode: "SinglePlayer",
        }
      : {}),
    ...(path === "/discover"
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: programs.map(([name, , description, url], i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: { "@type": "WebPage", name, url, description },
            })),
          },
        }
      : {}),
    name: title,
    description: desc,
    url,
    inLanguage: "en",
    publisher: {
      "@type": "Organization",
      name: "RayneOps",
      url: "https://rayneops.dev/",
    },
    ...(type === "Article"
      ? {
          headline: title,
          author: { "@type": "Organization", name: "RayneOps" },
        }
      : {}),
  };
  const links = nav.map(([id, label, I]) => (
    <a
      key={id}
      aria-label={label}
      title={label}
      aria-current={path.split("/")[1] === id ? "page" : undefined}
      href={"/" + id}
    >
      <I size={20} />
      <span>{label}</span>
    </a>
  ));
  const body = (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      {front ? (
        <header className="top">
          <div className="wrap">
            {logo}
            <nav id="links">{links.slice(1)}</nav>
            {go("/home", "Open hub")}
            <button id="menu" aria-label="Menu" aria-expanded="false">
              <Menu />
            </button>
          </div>
        </header>
      ) : (
        <aside className="left">
          {logo}
          <button id="left" aria-label="Toggle navigation" aria-expanded="true">
            <PanelLeft />
            <span>Navigation</span>
          </button>
          <nav>{links}</nav>
        </aside>
      )}
      <main id="content">
        {!front && (
          <>
            <div className="mobile">
              {logo}
              <button
                id="mobile"
                aria-label="My activity"
                aria-expanded="false"
              >
                <ChartNoAxesColumn />
              </button>
            </div>
            <small>RayneOps / EduHub</small>
            <h1>{title}</h1>
            <p className="intro">{desc}</p>
          </>
        )}
        {content}
      </main>
      {front ? (
        <footer>
          <div className="wrap">
            {logo}
            <a href="https://rayneops.dev">Visit RayneOps →</a>
          </div>
        </footer>
      ) : (
        <aside className="right">
          <button id="right" aria-expanded="true" aria-label="Toggle activity">
            <PanelRight />
            <span>My activity</span>
          </button>
          <a href="/home" title="Reading progress">
            <Bookmark />
            <span>Reading list</span>
          </a>
          <div>
            <p className="record" />
            <hr />
            <small>Next challenge</small>
            <h3>Campus Kiosk</h3>
            <p className="result" />
            <a href="/play/campus-kiosk">Play now →</a>
            <hr />
            <p>Progress stays in this browser.</p>
          </div>
        </aside>
      )}
    </>
  );
  const root = "dist" + (path === "/" ? "" : path);
  mkdirSync(root.slice(0, root.lastIndexOf("/")) || "dist", {
    recursive: true,
  });
  writeFileSync(
    front ? "dist/index.html" : root + ".html",
    "<!doctype html>" +
      html(
        <html lang="en">
          <head>
            <meta charSet="utf-8" />
            <meta
              name="viewport"
              content="width=device-width,initial-scale=1"
            />
            <title>{title + " | RayneOps EduHub"}</title>
            <meta name="description" content={desc} />
            <meta
              name="robots"
              content={
                hidden ? "noindex" : "index,follow,max-image-preview:large"
              }
            />
            <link rel="canonical" href={url} />
            <meta name="twitter:card" content="summary" />
            <meta property="og:site_name" content="RayneOps EduHub" />
            <meta property="og:title" content={title} />
            <meta property="og:url" content={url} />
            <meta property="og:description" content={desc} />
            <meta
              property="og:type"
              content={type === "Article" ? "article" : "website"}
            />
            <link rel="icon" href="/brand.svg" />
            <link rel="stylesheet" href="/tokens.css" />
            <link rel="stylesheet" href="/site.css" />
            {script === "arcade" && (
              <link rel="stylesheet" href="/arcade.css" />
            )}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
            />
          </head>
          <body className={front ? "public" : "hub"}>
            {body}
            <script defer src="/app.js" />
            {script && <script defer src={"/" + script + ".js"} />}
          </body>
        </html>,
      ),
  );
}
page(
  "/",
  "Free learning and decision games for African students",
  "RayneOps EduHub offers free written lessons, thinking games and opportunity guides for learners across Africa.",
  <>
    <section className="hero">
      <div className="wrap duo">
        <div>
          <small>Personal growth for African learners</small>
          <h1>Practise the decisions school rarely teaches.</h1>
          <p className="intro">
            Read a short lesson, run a business or govern a region. Explore
            scholarships and competitions that put your ideas to work.
          </p>
          <div className="actions">
            {go("/play/campus-kiosk", "Play Campus Kiosk")}
            {go("/learn", "Browse lessons", true)}
          </div>
        </div>
        <a href="/play/campus-kiosk" className="panel feature">
          <div className="bar">
            <small>Business simulation</small>
            <b>Day 1 / 7</b>
          </div>
          <img src="/shop.svg" alt="Blue and white campus water kiosk" />
          <div className="pad">
            <div className="stats">
              <div>
                Starting cash<b>₦6,000</b>
              </div>
              <div>
                Stock<b>10 bottles</b>
              </div>
              <div>
                Trust<b>50 / 100</b>
              </div>
            </div>
            <div className="bar">
              <strong>What will you charge per bottle?</strong>
              <ArrowRight />
            </div>
          </div>
        </a>
      </div>
    </section>
    <section>
      <div className="wrap">
        <small>Learn &amp; read</small>
        <h2>Start with a question.</h2>
        {reading()}
      </div>
    </section>
    <section>
      <div className="wrap">
        <small>The Arcade</small>
        <h2>See where your choices lead.</h2>
        {gameCards}
      </div>
    </section>
    <section>
      <div className="wrap duo">
        <div>
          <small>Opportunities</small>
          <h2>Find your next application.</h2>
          <p>
            Explore official programme pages and check the current application
            window before you apply.
          </p>
          {go("/discover", "Explore opportunities")}
        </div>
        {listings}
      </div>
    </section>
    <section>
      <div className="wrap">
        <h2>Before you start</h2>
        <h3>What is RayneOps EduHub?</h3>
        <p>
          A free space for students across Africa to practise reasoning, explore
          social and economic questions and discover opportunities.
        </p>
        <h3>Do I need an account?</h3>
        <p>
          No. Your reading checklist and game progress stay in this browser.
          Clearing site data removes them.
        </p>
      </div>
    </section>
  </>,
  "",
  "WebSite",
);
page(
  "/home",
  "My hub",
  "Pick a lesson or play a round. This is your activity on this device.",
  <>
    <div className="panel pad">
      <p className="record" />
      <p className="result" />
      {go("/play/campus-kiosk", "Run the kiosk")}
    </div>
    <h2>Reading checklist</h2>
    {texts.map(([c, id, t]) => (
      <a key={id} data-item={id} className="row" href={"/" + c + "/" + id}>
        {t}
        <b />
      </a>
    ))}
    <h2>Play</h2>
    {gameCards}
  </>,
);
page(
  "/play",
  "Arcade",
  "Practise a decision and see what happens. Choose a free game.",
  gameCards,
);
for (const [id, name, d] of games)
  page(
    "/play/" + id,
    name,
    d,
    <>
      <div id={id === "campus-kiosk" ? "shop" : "arcade"}>
        <noscript>Enable JavaScript to play.</noscript>
      </div>
      <p>
        <a href="/play">← All games</a>
      </p>
      <article>
        <h2>How do you play {name}?</h2>
        <p>
          {
            {
              "campus-kiosk":
                "Choose your stock and selling price. The queue and forecast change as you adjust either control. Trade for one day to see the actual cash movement. Finish seven days with at least ₦15,000 and 50 trust. Each customer icon represents up to four buyers.",
              "the-governor":
                "Read the regional report, divide your budget and review the next turn. Compare the impact of debt payments with spending on public services.",
              "the-dilemma":
                "Choose a scenario, then decide whether to cooperate or compete. Watch your partner’s response over several rounds before changing strategy.",
              "memory-matrix":
                "Study the highlighted squares. Once they disappear, select them in order. Try Reverse mode to recall the last square first.",
              "logic-grid":
                "Pick a board size and use the clues to eliminate impossible matches. Start with a clue that rules out a specific pairing.",
            }[id]
          }
        </p>
        <a
          href={
            id === "campus-kiosk"
              ? "/learn/cash-flow"
              : id === "the-dilemma"
                ? "/learn/game-theory"
                : "/learn"
          }
        >
          Explore a related lesson →
        </a>
      </article>
    </>,
    id === "campus-kiosk" ? "shop" : "arcade",
    "VideoGame",
  );
page(
  "/learn",
  "Written lessons",
  "Learn about money and strategy through examples you can try in the Arcade.",
  reading("learn"),
);
page(
  "/articles",
  "Articles",
  "Read about everyday reasoning, social psychology and trade.",
  reading("articles"),
);
for (const [c, id, t, d, a, b, q, answer] of texts)
  page(
    "/" + c + "/" + id,
    t,
    d,
    <article>
      <p>{a}</p>
      <p>{b}</p>
      <h2>Check your thinking</h2>
      <details>
        <summary>{q}</summary>
        <p>{answer}</p>
      </details>
      <button className="btn" data-read={id}>
        Mark as read
      </button>
      <p>
        <a
          href={
            id === "cash-flow"
              ? "/play/campus-kiosk"
              : id === "game-theory"
                ? "/play/the-dilemma"
                : "/" + c
          }
        >
          Continue exploring →
        </a>
      </p>
    </article>,
    "",
    "Article",
  );
page(
  "/discover",
  "Opportunities",
  "Scholarships, competitions and internships for African learners. These are programme guides. Confirm eligibility and deadlines on each official site.",
  listings,
);
page(
  "/404",
  "Page not found",
  "This page is unavailable.",
  go("/", "Back home"),
);
writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
    "</urlset>",
);
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n",
);
writeFileSync(
  "dist/_headers",
  "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'\n",
);
