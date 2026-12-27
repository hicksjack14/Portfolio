const SITE_CONFIG = {
  // ── Social Links ──────────────────────────────────────────
  linkedin:  "https://www.linkedin.com/in/jack-hicks-0b4358293/",
  instagram: "https://www.instagram.com/jackzfilmz/",
  spotify:   "https://open.spotify.com/user/h%C3%B6lup%C3%ABan%C3%BCt?si=9822c7bb3f5e48eb",
  imdb:      "https://www.imdb.com/user/ur212405079/?ref_=up_nv_profile",
  letterboxd: "https://letterboxd.com/jackhicks/",
  strava:    "https://strava.app.link/DHMGAKfPW5b",
  youtube:   "",

  // ── Music Player ──────────────────────────────────────────
  spotifyPlaylist: "https://open.spotify.com/playlist/3yiy1sG74w6meId6oABqFT?si=mKiMjJqRQ4CLhxADaGelUg",

  // ── Contact ───────────────────────────────────────────────
  email: "jack.hunter.hicks@gmail.com",

  // ── Identity ──────────────────────────────────────────────
  location: "36.0334° N, 86.7825° W",
  timeZone: "America/New_York",

  // ── Crates ────────────────────────────────────────────────
  crates: {
    url: "https://crates-chi.vercel.app",
    // Album art is pulled live from the iTunes API (nothing stored in the repo)
    covers: [
      "Frank Ocean Blonde",
      "Kendrick Lamar good kid m.A.A.d city",
      "Steve Lacy Gemini Rights",
      "Mk.gee Two Star and the Dream Police",
      "Clairo Sling",
      "Tyler the Creator IGOR",
      "Pink Floyd Wish You Were Here",
      "Joni Mitchell Blue"
    ],
    photoWhy:   "assets/crates/high-school.jpg",
    photoWhyCaption: "Me in high school, when my friends and I were rating albums",
    photosBuild: [
      { src: "assets/crates/crates-ui.webp",       caption: "What Crates looks like today" },
      { src: "assets/crates/crates-profile.webp",  caption: "Your profile and shelf" },
      { src: "assets/crates/crates-catalogs.webp", caption: "Catalogs, for digging through the bins" }
    ],
    why: [
      "I've always wanted something made specifically for reviewing music, and for doing it with friends. In high school, my friends Adarsh and Ian and I would listen to albums together and review them afterward. I wish we had kept a record of everything we listened to back then. Now we can.",
      "I used Claude to build Crates, but it wasn't just a prompt and done. The engineering, the prompting, and a lot of the coding were mine, and I went out and found the free assets and data sources I'm allowed to use to fill it in."
    ],
    playlist: {
      id: "78wu85fvi7lwO9OhIr4ACz",
      text: "Before Crates, this playlist was how I kept track of what I listened to. It has almost all of the music I've ever played on Spotify. I haven't added to it recently, but there's a lot in here."
    },
    features: [
      { name: "LOG",     text: "Star ratings out of 5, format, listen date, and private liner notes for every album." },
      { name: "LISTS",   text: "Sort albums into your own colored crates, however you want to group them." },
      { name: "QUEUE",   text: "Save albums you want to hear next, drag them into the order you'll listen, and see the genres your queue leans toward." },
      { name: "POSTS",   text: "Share a rating or just say something. Like posts, reply, and switch the feed between everyone and the people you follow." },
      { name: "FRIENDS", text: "Follow people, read their posts, see what they're spinning." },
      { name: "TASTE",   text: "A short quiz feeds suggestions, so a new account never starts empty." }
    ],
    build: [
      { title: "Start with the feeling",
        text: "Before any code, I wrote down the mood: vinyl at night. Warm near-black, real album art as the only color, one bright accent. Everything got built to serve that." },
      { title: "Build it with Claude Code",
        text: "I planned the structure, wrote the prompts, read and edited the code, and pushed each piece until it felt right. Claude did a lot of the typing, but the decisions were mine. Next.js on the front, Tailwind for style, Framer Motion for movement." },
      { title: "Plug in real music data",
        text: "Search runs on Spotify, with Deezer as a backup and MusicBrainz for genres. Spotify once locked my app out for 18 hours after I over-called it, so now every search is cached and Deezer steps in when Spotify says no." },
      { title: "Give it accounts and a memory",
        text: "Email and password sign-in with encrypted sessions, and a Postgres database on Neon holding every log, list, follow and post. Rate limits live in the database, because a serverless app can't remember anything in memory." },
      { title: "Ship it to friends",
        text: "Pushed to GitHub, deployed on Vercel, tested with throwaway accounts before anyone real touched it. It's live now and owned by my LLC, JHH LLC." }
    ],
    stack: ["NEXT.JS 16", "TAILWIND", "FRAMER MOTION", "PRISMA", "NEON POSTGRES", "VERCEL", "SPOTIFY API", "DEEZER API", "CLAUDE CODE"]
  },

  // ── First three jobs, shown in the scroll cue under the name ──
  projects: [
    { title: "UNIVERSITY UNION", role: "DIRECTOR OF SOCIAL MEDIA" },
    { title: "LOUD AND CLEAR", role: "MUSIC JOURNALIST" },
    { title: "LINEUP", role: "CO-CREATOR & PROJECT LEAD" }
  ]
};

// ── The page: what the dots build, in order (stage.js draws these, dots.js animates them) ──
// sym: a picture in assets/dots/ (or "word:ONE|TWO" for lettering). short: a shorter stop on the scroll.
// demo.full opens the full-screen player; demo.href opens a link. page: the role page it opens (SITE_CONFIG.pages, below).
SITE_CONFIG.stage = {
  work: [
    { sym: "uu", title: "University Union", role: "Director of Social Media",
      text: "One of the biggest student-run entertainment organizations in the country. I lead its social team, and I still go out and shoot.",
      demo: { img: "uu-ask.jpg", mini: "uu-ask-mini.mp4", full: "uu-ask-full.mp4", label: "Watch the reel", tall: true },
      page: "university-union", pageLabel: "See the growth" },
    { sym: "otn", title: "Loud and Clear", role: "Music journalist",
      text: "A live music show on Orange Television Network. I started on camera, then booked the talent and cut the show as Technical Director. Now I interview the artists on screen.",
      demo: { img: "lac.jpg", mini: "lac-mini.mp4", full: "lac-full.mp4", label: "Watch the interview" },
      photo: ["assets/resume/otn-camera.webp", "Jack Hicks running a camera at a Loud and Clear shoot"],
      page: "loud-and-clear", pageLabel: "The full story" },
    { sym: "crown", title: "Uncrowned", role: "Production intern, summer 2026",
      text: "A summer in New York on the Ariel Helwani Show: assets, courtesies, camera work, and weekly air time on Boys in the Back.",
      demo: { img: "unc.jpg", mini: "unc-mini.mp4", full: "unc-full.mp4", label: "Watch the clip" },
      page: "uncrowned", pageLabel: "The full story" },
    { sym: "espys", title: "The ESPYs", role: "Talent escort, July 2026", short: true,
      text: "One live night in New York, getting talent where they needed to be on ESPN's awards show.",
      page: "the-espys", pageLabel: "The full story" },
    { sym: "mh", title: "M&H Inc.", role: "Talent representative", short: true,
      text: "A student-run agency I co-founded with Nehru Madan. We repped Isabella Allon, Otto Awards Song of the Year winner.",
      demo: { img: "mh-deck.jpg", mini: "mh-deck.mp4", href: "assets/work/mh-inc/uta-pitch-deck.pdf", label: "See the pitch deck" },
      page: "mh-inc", pageLabel: "The full story" },
    { sym: "dorm", title: "dormTALK", keepCase: true, role: "Co-producer", short: true,
      text: "A podcast filmed in a south campus apartment, plus tinyDORM, our stage for Syracuse student musicians.",
      demo: { img: "dorm-set.jpg", mini: "dorm-mini.mp4", full: "dorm-full.mp4", label: "Watch tinyDORM" },
      page: "dormtalk", pageLabel: "The full story" }
  ],
  personal: [
    { sym: "lineup", title: "Lineup", role: "Co-creator and project lead",
      text: "A recruiting network for rugby. Players build a real profile, and coaches actually find them.",
      demo: { img: "lineup-breakdown.jpg", mini: "lineup-breakdown-mini.mp4", full: "../work/lineup/media/lineup-breakdown.mp4", label: "Watch it break down a match" },
      page: "lineup", pageLabel: "The case study" },
    { sym: "song-universe", title: "Song Universe", role: "My music library, in 3D",
      text: "Every genre is a galaxy, every artist is a star, every album is a planet. 4,272 songs, and I can fly to any of them.",
      demo: { img: "universe.jpg", mini: "universe-mini.mp4", full: "universe-full.mp4", label: "Watch the trailer" },
      page: "song-universe", pageLabel: "Visit the worlds" },
    { sym: "crates", title: "Crates", role: "Letterboxd for music",
      text: "Rate albums, build crates, and see what your friends are spinning. Live, with real users.",
      demo: { img: "crates.jpg", mini: "crates-mini.mp4", href: "https://crates-chi.vercel.app", label: "Open the app" },
      page: "crates", pageLabel: "How I built it" },
    { sym: "basement", title: "The Basement", role: "3D room you can walk around",
      text: "My own hangout, rebuilt in code. Pull a book off the shelf, put a record on, or play my games on the arcade machine.",
      demo: { img: "basement.jpg", mini: "basement-mini.mp4", full: "basement-trailer.mp4", label: "Watch the trailer" } },
    { sym: "trackz", title: "Trackz", role: "Browser game", short: true,
      text: "Pick a song and run it. Every obstacle lands on the beat, across five pixel-art worlds.",
      demo: { img: "trackz.jpg", mini: "trackz-mini.mp4", href: "game/index.html", label: "Play the game" } },
    { sym: "runlab", title: "Run Lab", role: "Training app", short: true,
      text: "Pulls every run from Strava, works out my paces, plans toward a race, and lines each run up with what I was listening to.",
      demo: { img: "runlab.jpg", alt: "Run Lab's race-time calculator", href: "runlab/index.html", label: "Try the demo" } },
    { sym: "wf-workers", title: "Want to know how I build?", role: "My workflow", short: true,
      text: "Every project above came out of one system: a crew of AI agents I run, a vault of notes they all read, and one rule that nothing ships without my yes.",
      href: "workflow.html", hrefLabel: "See how it works" }
  ],
  // The resume's left side: logo on top, then this underneath. Keyed by the row's data-sym.
  // clip + poster (assets/demos/) loop silently. photos (assets/resume/). tall: upright picture. text: a line or two.
  resume: {
    uu: { clip: "uu-ask-mini.mp4", poster: "uu-ask.jpg", tall: true, text: "Asking people at the Involvement Fair who they want to see next. I co-lead content across every platform for a page of more than 12,500 followers." },
    crown: { photos: [["uncrowned-desk.webp", "Jack Hicks in the Ariel Helwani Show studio"], ["uncrowned-crew.webp", "Jack Hicks with the Boys in the Back crew"]], text: "On air weekly for Boys in the Back, plus shadowing across every department." },
    espys: { text: "Escorted talent through the whole live broadcast on July 15, 2026, and moved more of them where they needed to be all night. A close look at live TV at full scale." },
    mh: { clip: "mh-deck.mp4", poster: "mh-deck.jpg", text: "Pitching honestav to UTA in person in New York. I also ran the rollout of three singles for Isabella Allon." },
    otn: { clip: "lac-mini.mp4", poster: "lac.jpg", text: "Interviews I write myself, 5 to 10 minutes each. Before that I cut two to four cameras live and booked more than 10 artists." },
    olered: { text: "A five-story music venue and restaurant in Nashville. I guided guests through events and supported artists and VIPs during nights like Spotify House at CMA Fest." },
    dorm: { clip: "dorm-mini.mp4", poster: "dorm-set.jpg", text: "tinyDORM, our stage for Syracuse student musicians. This one is ÉTN & Friends, May 2024." },
    syracuse: { text: "The Newhouse School of Public Communications: Television, Radio and Film on the Entertainment Business track, with minors in Business and History." },
    claude: { badges: [["ai-fluency.webp", "AI Fluency: Framework and foundations", "81080c59d8e20fcc7dda607f29469fe4"], ["claude-101.webp", "Claude 101", "d87f14015d22756d1f3923aa4adf87b5"], ["claude-code-101.webp", "Claude Code 101", "5af755b728ffe8c85a0b3fb7bd252401"]], text: "Tap a badge to verify it." }
  }
};

// ── Role pages (pages.js). One per job, opened by "The full story" and by the names in the resume. ──
// Address: jackhicks.io/#/university-union. Order here is the order of "Next". title: one entry per line.
// blocks, in the order they show:
//   say    text beside nothing (side: "right" to move it over)
//   split  one clip or photo beside text (flip: true swaps the sides)
//   film   a clip across the page
//   photo  a photo across the page (w: its width in percent), always whole, never cropped
//   strip  several photos in a row
//   dots   a stop where the field builds something: word:ON|AIR, count:700:+700 (exactly 700 dots), bars:500,450:25, feeds:4
//   rows   a name and a line each, like the resume. big: just the names, large
//   shots  clips with a heading and a line each, the first one full width
//   bill   an artist: her record (cover from Apple's public search), then what happened
//   list   plain lines
//   through a number you see footage through
//   record a song that plays
//   people photos of people, loaded from where they were published, with credit
//   clips  clips that open with sound. worlds: planets. does: Crates' features, acted out
//   links  buttons out
SITE_CONFIG.pages = {
  work: [
    { slug: "university-union", sym: "uu", title: ["University", "Union"], role: "Director of Social Media", when: "Jan 2026 to now, Syracuse",
      lead: "University Union is one of the biggest student-run entertainment organizations in the country, booking artists for Syracuse's student events.",
      blocks: [
        { split: { demo: { img: "uu-ask.jpg", mini: "uu-ask-mini.mp4", full: "uu-ask-full.mp4", label: "Watch the reel", tall: true } },
          text: ["I started on the board as Communications Coordinator and content creator, spending most of my time making content for our events. That meant going out on campus, getting students on camera, and building videos for events like Block Party.",
                 "In May 2026 I stepped into the role of Director of Social Media for the 2026-27 board, alongside Elenore Fresnel. Our goal is to bring something new to the board: creative content strategies that actually grow a following, and a data-driven approach to posting so that everything we put out is backed by what we know works."] },
        { through: { n: "+700", what: "new followers", clip: "uu-wall", alt: "Three reels side by side: students on campus answering questions on camera" },
          text: "12.6K in late August, 13.1K by September 25, 13.3K in late October, all while I was Director of Social Media." },
        { through: { n: "950K", what: "engagements in two months", img: "assets/work/university-union/block-party.webp", alt: "The University Union socials board at Block Party" },
          text: "500K from August 25 to September 25, then 450K from September 25 to October 25." },
        { list: ["Co-lead content strategy across every platform with Elenore",
                 "Plan the weekly content schedule",
                 "Serve as primary liaison between the social media board and all other UU boards",
                 "Coordinate with external organizations to amplify event marketing reach",
                 "Develop reels, stories, and captions aligned with a content planning calendar"], title: "What I do" },
        { links: [["View on Instagram", "https://www.instagram.com/universityunion/"]],
          skills: "Social media strategy, event marketing, content creation, brand communications, audience growth." }
      ] },

    { slug: "loud-and-clear", sym: "otn", title: ["Loud and", "Clear"], role: "Music journalist, Orange Television Network", when: "Jan 2025 to now, Syracuse",
      lead: "Loud and Clear puts live performances on Orange Television Network, Syracuse's student station. I sit down with the artists.",
      blocks: [
        { split: { demo: { img: "lac.jpg", mini: "lac-mini.mp4", full: "lac-full.mp4", label: "Watch full screen" } }, wide: true, title: "I write every question",
          text: ["Each interview runs 5 to 10 minutes and airs in the same episode as the performance.", "This one is my conversation with Daniel Mason, from October 2026."],
          link: ["The whole episode", "https://www.youtube.com/watch?v=YCOf3qyZrRA"] },
        { rows: [["Camera operator", "I started on Loud and Clear as a camera operator."],
                 ["Day of show", "By my second semester I was running day of show."],
                 ["Technical Director and talent booker", "I did A&R research, reached out to artists and booked more than 10 of them to lock in our shoot schedule. I took each episode from that first message through the final YouTube upload."],
                 ["Music journalist", "Now I am in front of the camera. I hope to step into the EP role next semester."]],
          title: "Four jobs, one show", beside: { src: "assets/resume/otn-camera.webp", w: 675, h: 900, alt: "Jack Hicks running a camera at a Loud and Clear shoot" } },
        { dots: "feeds:4", alt: "1 2 3 4", title: "Two to four cameras, cut live", text: "As Technical Director I sat at the switcher during live shoots, cutting between 2 to 4 camera feeds in real time." },
        { say: ["This show taught me what patience in production actually looks like.",
                "I helped my colleague Kyra Rubenstein learn the ropes behind talent booking and day of show managing. She has blossomed into booking artists on her own."], side: "right" },
        { photo: { src: "assets/work/orange-tv-network/crew.webp", w: 1800, h: 1350, cap: "Myself with the Loud and Clear crew after a successful Spring '26 sem" } },
        { links: [["Watch on YouTube", "https://www.youtube.com/channel/UCrqsGFd3t6BhNosyUm_HU2Q"]],
          skills: "Live TV production, technical direction, multi-camera switching, talent booking, music journalism, interviewing, post-production." }
      ] },

    { slug: "uncrowned", sym: "crown", title: ["Uncrowned"], role: "Production intern", when: "Summer 2026, New York",
      lead: "This summer I worked in New York with Uncrowned, Ariel Helwani's combat sports media company, as a Production Intern on the Ariel Helwani Show.",
      blocks: [
        { strip: [{ src: "assets/work/uncrowned/boys-in-the-back-crew.webp", w: 1086, h: 1448, cap: "With the crew of the Ariel Helwani Show" },
                  { src: "assets/work/uncrowned/first-interns.webp", w: 1121, h: 2000, cap: "Ariel's shoutout to the first-ever Uncrowned interns" },
                  { src: "assets/work/uncrowned/gc-and-ric.webp", w: 1300, h: 1734, cap: "With GC and Ric from Boys in the Back" }] },
        { clips: [
            { clip: "air-signoff", name: "Last day", text: "July 30. They called the interns into the studio and let us close out the show." },
            { clip: "air-peaks", name: "The Twin Peaks debate", text: "July 2. I put the first airing of Twin Peaks on my list, and New York Rick wasn't buying that I'd seen it." },
            { clip: "air-moscow", name: "Metallica in Moscow", text: "July 2. Why one 1991 show in Russia made my top five moments in American pop culture." }
          ], title: "Boys in the Back, every Thursday", text: "On Thursdays I got handed a mic for Boys in the Back and went on air anywhere from a few minutes to a full hour." },
        { split: { demo: { img: "unc.jpg", mini: "unc-mini.mp4", full: "unc-full.mp4", label: "Watch the clip" } }, flip: true,
          text: ["Day to day I helped the show with developing assets, handling courtesies, and small production stuff like camera work and whatever else came up."] },
        { big: ["Exec Producer", "Graphics Producer", "Technical Director", "Audio Engineer"], first: "I shadowed these four, and picked up something from every department." },
        { photo: { src: "assets/resume/uncrowned-desk.webp", w: 900, h: 675, alt: "Jack Hicks in the Ariel Helwani Show studio", size: 62 } },
        { links: [["Visit Uncrowned", "https://www.uncrowned.com"], ["Ariel Helwani on YouTube", "https://www.youtube.com/@ArielHelwani"]],
          skills: "Sports media, production, live TV, on-air." }
      ] },

    { slug: "the-espys", sym: "espys", title: ["The", "ESPYs"], keepCase: true, role: "Talent escort", when: "July 15, 2026, New York",
      lead: "I worked as a Talent Escort at The ESPYs, ESPN's annual awards show honoring the best in sports.",
      blocks: [
        { people: [
            { name: "Kelis Armstrong", text: "Triple jumper at Howard. Uses track to teach health in Washington, D.C.", at: "42% 50%", src: "https://hubison.com/images/2026/5/3/Aggie_Classic_Day_2-18_rnNou.jpg", alt: "Kelis Armstrong mid-jump for Howard at the Aggie Classic", credit: "Jasmine Jackson, Howard Athletics", from: "https://hubison.com/news/2026/7/15/womens-track-and-field-armstrong-honored-with-2026-billie-jean-king-youth-leadership-award.aspx" },
            { name: "Julia Howe", text: "Team USA triathlete. Founded Hitting The Wall, health education for girls in sport.", at: "52% 50%", src: "https://girlslife.com/wp-content/uploads/2026/08/julia-howe-main.jpg.webp", alt: "Julia Howe on the big screen above the stage as the award is presented", credit: "courtesy of Julia Howe, Girls' Life", from: "https://girlslife.com/trending/327482/exclusive-julia-howe-proves-her-biggest-win-isnt-just-her-espy-award/" },
            { name: "Samuel Phillips", text: "Gymnast at Nebraska and Illinois. Works on inclusion in college sports.", at: "50% 50%", src: "https://images.sidearmdev.com/resize?url=https%3A%2F%2Fdxbhsrqyrr690.cloudfront.net%2Fsidearm.nextgen.sites%2Ffightingillini.com%2Fimages%2F2026%2F7%2F16%2F20260418_MGYM_NCAA_Championship_EZ_0450_0mexL.jpg&width=1600&type=jpeg", alt: "Samuel Phillips with his arms raised after a routine for Illinois", credit: "Eason Zhou, Fighting Illini", from: "https://fightingillini.com/news/2026/7/16/mens-gymnastics-phillips-wins-billie-jean-king-youth-leadership-award-at-2026-espy-awards" }
          ],
          lead: { src: "https://a.espncdn.com/combiner/i?img=%2Fphoto%2F2026%2F0805%2Fr1698044_1296x729_16%2D9.jpg&w=1296", w: 1296, h: 729, alt: "The three 2026 Billie Jean King Youth Leadership Award honorees on stage", cap: "The three honorees on stage. Photo: ESPN Images" },
          title: "The three I looked after",
          text: ["All three were there as honorees of the 2026 Billie Jean King Youth Leadership Award. I was assigned to escort them throughout the night, and spent the rest of the show moving around other talent as needed.",
                 "Getting to work the full event and see a live production at that scale up close was one of the most exciting things I've done."] },
        { links: [["Meet the honorees", "https://www.espn.com/espn/citizenship/story/_/page/Billie-Jean-King-Youth-Leadership-Award/billie-jean-king-youth-leadership-award"], ["Visit The ESPYs", "https://www.espn.com/espys/"]], skills: "Live events, talent handling, broadcast." }
      ] },

    { slug: "mh-inc", sym: "mh", title: ["M&H Inc."], role: "Talent representative", when: "Jan to May 2026, Syracuse",
      lead: "Co-founded with Nehru Madan through TRF 430, M&H Inc. was a student-run talent agency built around one idea: give artists what they need to move, and then get out of the way.",
      blocks: [
        { bill: [["Won", "Song of the Year", "at the Otto Awards"],
                 ["Shot", "A music video", "for her upcoming release"],
                 ["Opened for", "West 22nd", "on April 25, a band with nearly one million monthly listeners on Spotify"]],
          title: "Isabella Allon",
          sleeve: { find: "Isabella Allon", artist: "Isabella Allon", track: "Lover", alt: "Cover of Lover by Isabella Allon", cap: "Lover, released April 3, 2026", href: "https://open.spotify.com/artist/2iERIi50FwSNzNeT6j20K8" },
          text: ["We signed and managed her, helped develop her creative vision, connected her to real opportunities, and made sure she stayed in full control of who she is.",
                 "I reached out to bookers and other artists for live dates, built her content calendar, and worked with her on getting more out of every post."] },
        { record: { n: "+1,500", artist: "Isabella Allon", track: "Took the Lead" }, text: "monthly listeners, gained while we worked with her." },
        { split: { src: "assets/work/mh-inc/uta.webp", w: 1400, h: 1866, cap: "Myself with Nehru Madan at the UTA NYC offices pitching honestav" }, flip: true,
          text: ["We also completed a full A&R pitch for potential client honestav to UTA representatives. The pitch was named the top in the class."],
          demo: { img: "mh-deck.jpg", mini: "mh-deck.mp4", href: "assets/work/mh-inc/uta-pitch-deck.pdf", label: "See the pitch deck" } },
        { skills: "Talent management, A&R research, artist development, live booking, client pitching." }
      ] },

    { slug: "dormtalk", sym: "dorm", title: ["dormTALK"], keepCase: true, role: "Co-producer", when: "Sep 2023 to May 2024, Syracuse",
      lead: "dormTALK started with a phone call from Tyler Gentry. He had the idea, and I helped him build it out, co-producing episodes in his apartment on south campus.",
      blocks: [
        { split: { src: "assets/work/dormtalk-podcast/set.webp", w: 1300, h: 1734, alt: "The dormTALK set in a south campus apartment, from the show's poster" },
          text: ["I handled the creative side: visuals for Instagram and TikTok, captions that actually got people to stop scrolling, and filming and producing the episodes themselves."] },
        { film: { img: "dorm-set.jpg", mini: "dorm-mini.mp4", full: "dorm-full.mp4", label: "Watch tinyDORM" } },
        { say: ["That's tinyDORM, our take on NPR's Tiny Desk, giving a stage to Syracuse student musicians.", "It was the first time I got to see what it looks like when good content connects with a real audience."] },
        { links: [["Watch on YouTube", "https://www.youtube.com/@dormtalk5755"]],
          skills: "Podcast production, video editing, social media, content strategy, visual design." }
      ] }
  ],
  personal: [
    { slug: "lineup", sym: "lineup", title: ["Lineup"], role: "Co-creator and project lead", when: "Mar 2026 to now, Syracuse",
      lead: "Lineup is a recruiting network for rugby, built for players of all ages and especially early development, the years that lead to college and pro play. Players build a real profile and coaches actually find them.",
      blocks: [
        { film: { img: "lineup-breakdown.jpg", mini: "lineup-breakdown-mini.mp4", full: "../work/lineup/media/lineup-breakdown.mp4", label: "Watch the full breakdown, 3 minutes" } },
        { say: ["That is real Syracuse match film. The computer finds and follows the players, then the coaching is drawn on top: who has the ball, where the space is, what to take to practice.",
                "I co-created Lineup and lead it, from the pitch to the build. It began as film analysis, using the Syracuse men's rugby team as a test. In September I presented the MVP proposal to my two advisors, and in October it grew into a network of players, coaches and programs."], side: "right" },
        { title: "What I'm doing",
          shots: [
            { clip: "lineup-3d", w: 1600, h: 500, name: "Turning film into 3D", text: "I'm teaching Lineup to rebuild a play on a 3D field straight from the film. It's a computer draft, so a coach still fixes the spots it gets wrong.", alt: "Match film with the players marked, beside the same play on a 3D field" },
            { clip: "lineup-map", w: 1120, h: 630, name: "Mapping the whole match", text: "Every kick-off, lineout, scrum and penalty sits on one timeline. Press one and that play runs.", alt: "The Match screen: a play on top, the match timeline underneath" },
            { clip: "lineup-board", w: 1120, h: 630, name: "Building a play board", text: "Turn a play around, see it from above, then draw another way to run it.", alt: "A lineout on the 3D play board, seen from different sides" },
            { clip: "lineup-fix", w: 1120, h: 630, name: "Letting coaches correct it", text: "When the computer isn't sure, it says so. The coach puts it right, and every fix is saved to train the next version.", alt: "The Fix the spots screen: match film with players marked and a panel to correct one" },
            { clip: "lineup-reel", w: 1120, h: 630, name: "Making highlight videos", text: "Pick the clips, add a name, and Lineup makes the video.", alt: "The highlight video screen, from choosing clips to the finished video" }
          ] },
        { showcase: "lineup" },
        { skills: "Product strategy, network design, computer vision, AI agents, brand design, sports tech, video production. Built on Next.js, Supabase and Vercel." }
      ] },

    { slug: "song-universe", sym: "song-universe", title: ["Song", "Universe"], role: "My music library, in 3D", when: "Dec 2026 to now",
      lead: "I turned the playlist I put everything in, 4,272 songs, into a universe I can fly through. Genres are galaxies, artists are stars, albums are planets, and songs are moons or places you can land.",
      blocks: [
        { film: { img: "universe.jpg", mini: "universe-mini.mp4", full: "universe-full.mp4", label: "Watch the trailer" } },
        { say: ["I listen to everything, and a list of songs never showed me that. I wanted to see it all at once, and see what sits next to what.",
                "I planned it, art directed it and built it with Claude Code. The galaxies are real Hubble and NASA photos, with my artists sitting on their arms. The biggest artist in each one is the black hole in the middle."], side: "right" },
        { worlds: [
            { src: "galaxy", wide: true, name: "Hip-hop", text: "The biggest galaxy I have. It's NGC 1566, photographed by Hubble.", alt: "A gold and violet spiral galaxy" },
            { src: "damn", name: "DAMN.", text: "Kendrick Lamar. It shatters, then takes it back. The album plays in reverse too.", alt: "A red planet breaking into pieces" },
            { src: "eq", name: "808s & Heartbreak", text: "Kanye West. A city of equalizer bars.", alt: "A planet covered in pink and blue equalizer bars" },
            { src: "okcomputer", name: "OK Computer", text: "Radiohead. Move around, and it follows you.", alt: "A planet that is one giant blue eye" },
            { src: "donut", name: "MM..FOOD", text: "MF DOOM. It had to be a donut.", alt: "A pink donut-shaped planet" },
            { src: "purplerain", name: "Purple Rain", text: "Prince. Purple crystal, still growing.", alt: "A purple crystal planet with spikes" },
            { src: "wall", name: "The Wall", text: "Pink Floyd. One wall, bent all the way around.", alt: "A planet built from white bricks" },
            { src: "drake", wide: true, name: "Drake", text: "The black hole at the center of hip-hop.", alt: "A black hole bending the light around it" },
            { src: "astroworld", name: "Astroworld", text: "Travis Scott. A star with a theme park on it and a gold head on top.", alt: "A gold star covered in rides, topped by a gold head" },
            { src: "vinyl", name: "Doggystyle", text: "Snoop Dogg. A record the size of a planet, still spinning.", alt: "A planet shaped like a blue vinyl record" },
            { src: "mushrooms", name: "Greatest Hits", text: "Fleetwood Mac. Mushrooms taller than mountains.", alt: "A planet covered in giant glowing mushrooms" },
            { src: "puppets", name: "Master of Puppets", text: "Metallica. A moon, because it's a favorite.", alt: "A moon of black rock and lava, erupting" },
            { src: "blood", name: "BLOOD.", text: "Kendrick Lamar. A moon under a wet red mist.", alt: "A dark red moon" },
            { src: "lethrax", name: "Lethrax", text: "The junk world. Songs I used to play and stopped wash up here.", alt: "A rusted junk planet with an orange glow" }
          ], title: "Some of my favorite worlds" },
        { rows: [["It knows what I play", "It reads my play log, which updates from Spotify. Favorites become moons. Songs I stop playing drift off to the junk world."],
                 ["It finds what goes together", "Pick a song and lines light up to the ones like it. It learned that from how I build my 49 playlists."],
                 ["It finds what I haven't heard", "The dark parts are music I haven't saved. Search near a world I love and it lights up a few songs, each with a reason."],
                 ["It can blend", "Pick up to six songs and it finds what sits between them."]], title: "How it finds music" },
        { skills: "Three.js, JavaScript, Python, Claude Code. Space photos and maps: NASA, ESA, STScI and USGS. It stays private because it holds everything I listen to.", skillsLabel: "Under the hood" }
      ] },

    { slug: "crates", sym: "crates", title: ["Crates"], role: "Letterboxd for albums", when: "Live, with real users",
      lead: "Crates is a diary for the music you listen to. Log an album, rate it, write yourself a private note, drop it in a list. Then see what your friends are spinning.",
      go: ["Open Crates", SITE_CONFIG.crates.url],
      blocks: [
        { covers: SITE_CONFIG.crates.covers },
        { split: { src: SITE_CONFIG.crates.photoWhy, w: 1500, h: 2000, cap: SITE_CONFIG.crates.photoWhyCaption }, flip: true, title: "Why I made it", text: SITE_CONFIG.crates.why },
        { does: SITE_CONFIG.crates.features, covers: SITE_CONFIG.crates.covers, title: "What it does" },
        { photo: { src: SITE_CONFIG.crates.photosBuild[0].src, w: 1485, h: 812, cap: SITE_CONFIG.crates.photosBuild[0].caption } },
        { rows: SITE_CONFIG.crates.build.map(function (s) { return [s.title, s.text]; }), title: "How I built it" },
        { strip: SITE_CONFIG.crates.photosBuild.slice(1).map(function (p) { return { src: p.src, w: 1485, h: 812, cap: p.caption }; }) },
        { skills: "Next.js 16, Tailwind, Framer Motion, Prisma, Neon Postgres, Vercel, Spotify API, Deezer API, Claude Code.", skillsLabel: "Under the hood" }
      ] }
  ]
};

// ── Lineup case study (showcase.js) ─
SITE_CONFIG.showcases = {
  lineup: {
    timeline: [
      { when: "Mar 2026", title: "Lineup begins", text: "AI film analysis for rugby, shaped by five problems a coach sees every week." },
      { when: "May 2026", title: "The pitch film",  text: "A 58-second trailer, built in Remotion." },
      { when: "Sep 2026", title: "The network",     text: "Narrowed to one sport, one level, one clear user. Proposal presented." },
      { when: "Oct 2026", title: "Three sides",     text: "Programs and coaching openings added, and the vision model tested on real match footage." },
      { when: "Dec 2026", title: "The film room",   text: "Coach breakdowns, shared moments and player-built highlight reels, in a new design." }
    ],
    lineup: {
      kicker: "Now",
      name: "LINEUP",
      tagline: ["GET SEEN.", "GET RECRUITED."],
      sub: "A recruiting network for rugby, from early development to college and pro.",
      problem: "Recruiting is still word of mouth. Clips live in group chats and random links, players post and hope, and the tools that exist are built for reviewing film, not for discovery.",
      steps: [
        { t: "Post",           d: "A player builds a profile and links their clips" },
        { t: "Get discovered", d: "Coaches search by position, grad year and region" },
        { t: "Connect",        d: "The coach messages the player directly, in the app" }
      ],
      sides: [
        { k: "Players",  items: ["Build a real profile: position, grad year, stats, team", "Link clips you already have (YouTube, Vimeo, any film site)", "See exactly which coaches and programs viewed you", "Message coaches, or get messaged first"] },
        { k: "Coaches",  items: ["Search and filter players by position, grad year and region", "Shortlist prospects and see who else is watching them", "Build a coach profile: experience, certifications, philosophy", "Apply to programs for coaching roles"] },
        { k: "Programs", items: ["An org page for your college, high school or academy", "Post coaching openings and review applicants", "Search and message coaches directly", "A verified badge so everyone knows it is real"] }
      ],
      watching: "Players know they're not shouting into the void. Coaches see real signal. That one feature is the difference between a listing site and a network.",
      scope: "Rugby first, all ages, early development to college and pro. More sports next.",
      stills: {
        label: "Inside the film room",
        items: [
          { src: "assets/work/lineup/media/still-1-match-room.jpg", alt: "The coach's match room: match film with drawn lines on the left, the list of marked moments on the right", cap: "The coach's match room. Every moment marked on the film, with the lines drawn on." },
          { src: "assets/work/lineup/media/still-2-breakdown.jpg", alt: "A paused frame of match film with Brown's defensive line drawn on and a teaching-moment caption", cap: "The breakdown Lineup writes for each moment, drawn from tracking the players." },
          { src: "assets/work/lineup/media/still-3-share.jpg", alt: "The Share panel: pick players, add a line, send", cap: "The coach shares a teaching moment with the players in it, plus a line." },
          { src: "assets/work/lineup/media/still-4-player-reel.jpg", alt: "A player's moments next to their highlight reel and a Publish button", cap: "Players see every moment they're in, then build their own reel from any play." },
          { src: "assets/work/lineup/media/still-5-recruiter.jpg", alt: "A player's public profile with a highlight clip playing, lines drawn on", cap: "Recruiters watch the reel on the player's profile. Never the coach's note." },
          { src: "assets/work/lineup/media/still-6-phone.jpg", alt: "Three phone screens: Today, My moments and My highlight reel", cap: "The same flow on a phone, where most players will see it." }
        ],
        note: "Real screens from the working app, running on demo data. Names are made up."
      },
      legal: "Lineup: name, logo, lettering, concept and designs © 2026 Jack Hicks. All rights reserved. This page is a concept preview; sample names and data are fictional.",
      phase2: "Phase 2: upload raw match footage and computer vision cuts the highlights for you. The detection test is further down."
    },
    findings: {
      kicker: "The AI test",
      tagline: ["WE TESTED THE BEST", "OPEN-SOURCE MODELS."],
      intro: "To cut highlights automatically, Lineup has to find every player in raw match footage. I ran the leading open-source detectors on a real Syracuse match clip, with the same tracker on the same Mac.",
      compare: { src: "assets/work/lineup/media/detect-compare.mp4", a: { n: "YOLO11m", l: "AGPL-3.0" }, b: { n: "RF-DETR Small", l: "Apache 2.0" }, caption: "Same clip, same tracker. Amber is the coach, labeled by hand." },
      rows: [["Players per frame", "19.2", "18.8"], ["Speed on a laptop", "4.8 fps", "8.2 fps"], ["License", "AGPL-3.0 or paid", "Apache 2.0"]],
      verdict: "Both find the same players. RF\u2060-\u2060DETR runs 1.7 times faster and has the cleaner license, so it is the pick.",
      caveat: "A by-eye comparison on one 5-second clip. There is no accuracy score yet; that needs a hand-labeled test set.",
      gapsLabel: "What it cannot do yet",
      gaps: ["Boxes the coach and referee as players", "Track IDs switch in crowded moments", "The ball is not detected"],
      vetLabel: "Checked before it ran",
      vet: [{ n: 84, l: "packages scanned" }, { n: 4, l: "patched" }, { n: 0, l: "known vulnerabilities left" }, { n: 2, l: "model files clean" }],
      vetNote: "A hash-pinned install in an isolated environment, with telemetry off.",
      roadLabel: "What's next",
      road: [
        { t: "MVP", items: ["Player and coach profiles", "Search and filters", "Inbox and who viewed me"] },
        { t: "PROGRAMS", items: ["Org pages and rosters", "Coaching openings board", "Verified badges"] },
        { t: "AI HIGHLIGHTS", items: ["Auto-cut key moments", "Tell players, coaches and refs apart", "Fine-tune on rugby data"] }
      ],
      roadNote: "Concept stage. Nothing above is shipped yet."
    },
    vision: {
      kicker: "Where it started",
      name: "LINEUP VISION",
      tagline: ["IT STARTED WITH", "FILM ANALYSIS."],
      detectVideo: "assets/work/lineup/media/detect-rfdetr.mp4",
      intro: "Lineup began as an AI film-analysis platform for rugby, built with the Syracuse men's rugby team as a test. It taught me the sport's real problems, and its computer vision is what will power Lineup's Phase 2 highlights.",
      trailer: { src: "assets/work/lineup/media/lineup-pitch-film.mp4", poster: "assets/work/lineup/media/lineup-pitch-poster.jpg", caption: "The pitch film, 58 seconds, built in Remotion" },
      compare: { them: "Other tools", themPrice: "STORE IT.", themText: "Your footage sits in a folder.", us: "Lineup", usText: "Watches it, then tells you what happened." },
      problems: [
        { t: "Decision-making under pressure", d: "Players struggle to read a closing defence and pick pass, kick or carry." },
        { t: "Skill execution",                d: "Passing, tackling and handling hold up in training and crack in matches." },
        { t: "Defensive line shifting",        d: "A line that bunches leaves gaps. Where was each defender when it broke?" },
        { t: "Off-ball work rate",             d: "Cameras follow the ball carrier. Everyone else goes untracked." },
        { t: "Set piece to attack",            d: "The lineout is won, then the shape falls apart." }
      ],
      problemsNote: "These came from a coach, not from me. They're what he sees on the pitch every week.",
      pipeline: [
        { k: "DETECT",  t: "Find every player", d: "A vision model boxes every player in every frame of match footage." },
        { k: "POSE",    t: "Read the body",     d: "A pose model maps 17 keypoints on each player: head, shoulders, elbows, hips, knees, ankles." },
        { k: "ENRICH",  t: "Turn pixels into metrics", d: "A data agent converts raw coordinates into joint angles, speed and coaching flags." },
        { k: "REPORT",  t: "Write the coaching note",  d: "An analyst agent writes a specific report tied to that exact moment." }
      ],
      raw: [ ["left_knee y:290, ankle y:332", "kneeBend 179°", "upright_pass_posture"], ["hip y:248, nose y:180", "spineAngle 0.0°", "torso fully vertical"], ["left_wrist x:395, shoulder x:430", "armAngle 179°", "arm_fully_extended_at_release"] ],
      report: { who: "SU_09, scrum-half, off-nine pass", text: "Knee bend of 179 degrees and a spine angle of 0 means SU_09 is standing fully upright while passing. That creates three problems: defenders can read an upright nine, there is no torque because the pass is all arm, and the ball is exposed to a strip. Encourage a lower base to generate torque and protect the ball." }
    }
  }
};
