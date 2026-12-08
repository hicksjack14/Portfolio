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
        text: "Before any code, I wrote down the mood: vinyl at night. Warm near-black, real album art as the only color, one amber accent. Everything got built to serve that." },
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

  // ── Projects ──────────────────────────────────────────────
  // UU and Loud and Clear are both ongoing (tagged "CURRENT") and grouped
  // first; remaining cards ordered most recent first by actual date:
  // Uncrowned (Summer 2026) > ESPYs (Jul 2026) > M&H (Jan 2026) > dormTALK (2023-24).
  projects: [
    {
      id: 3,
      title: "UNIVERSITY UNION",
      role: "DIRECTOR OF SOCIAL MEDIA",
      type: "COMMS / CONTENT CREATION",
      medium: "SOCIAL MEDIA",
      year: "CURRENT",
      image: "assets/work/university-union/thuumbnail.jpeg",
      imageFit: "contain",
      logo: "assets/work/university-union/thuumbnail.jpeg",
      photo: "assets/work/university-union/photo2.jpeg",
      photoCaption: "Myself with the socials board after a successful night at Block Party",
      // Growth piece (uu-growth.js). Month one = late Aug to late Sep 2026, month two = late Sep to late Oct.
      // To update: add a month to engagements.months each month, and add points to
      // followers.points (or later, feed them live). Values are Jack's real numbers.
      growth: {
        eyebrow: "First two months as Director of Social Media",
        followers: {
          points: [ { label: "LATE AUG", value: 12600 }, { label: "SEP 25", value: 13100 }, { label: "LATE OCT", value: 13300 } ],
          axisMin: 12000, axisMax: 13500
        },
        engagements: {
          months: [ { label: "AUG 25 - SEP 25", value: 500000 }, { label: "SEP 25 - OCT 25", value: 450000 } ]
        },
        note: "Followers axis starts at 12K so the change is readable."
      },
      link: "https://www.instagram.com/universityunion/",
      linkLabel: "View on Instagram",
      detail: {
        accent: "#059669",
        accentRgb: "5, 150, 105",
        dates: "Jan 2026 to Present",
        location: "Syracuse, NY",
        description: "University Union is one of the biggest student-run entertainment organizations in the country, booking artists for Syracuse's student events. I started on the board as Communications Coordinator and content creator, spending most of my time making content for our events. That meant going out on campus, getting students on camera, and building videos for events like Block Party. In May 2026 I stepped into the role of Director of Social Media alongside Elenore Fresnel. Our goal is to bring something new to the board: creative content strategies that actually grow a following, and a data-driven approach to posting so that everything we put out is backed by what we know works.",
        bullets: [
          "Promoted to Director of Social Media for the 2026–27 board, co-leading alongside Elenore Fresnel",
          "Serve as primary liaison between the social media board and all other UU boards",
          "Coordinate with external organizations to amplify event marketing reach",
          "Develop reels, stories, and captions aligned with a content planning calendar"
        ],
        tags: ["Social Media Strategy", "Event Marketing", "Content Creation", "Brand Communications", "Audience Growth"]
      }
    },
    {
      id: 2,
      title: "LOUD AND CLEAR",
      role: "MUSIC JOURNALIST",
      roleShort: "MUSIC JOURNALIST",
      type: "ORANGE TELEVISION NETWORK",
      medium: "LIVE PRODUCTION",
      year: "CURRENT",
      image: "assets/work/orange-tv-network/thumbnail.png",
      logo: "assets/work/orange-tv-network/otn%20logo.jpg",
      photo: "assets/work/orange-tv-network/photo2.jpeg",
      photoCaption: "Myself with the Loud and Clear crew after a successful Spring '26 sem",
      link: "https://www.youtube.com/channel/UCrqsGFd3t6BhNosyUm_HU2Q",
      detail: {
        accent: "#7C3AED",
        accentRgb: "124, 58, 237",
        dates: "Jan 2025 to Present",
        location: "Syracuse, NY",
        description: "I started on Loud and Clear as a camera operator. By my second semester I was running day of show, and from there I became Technical Director and talent booker for the production on Orange Television Network. Now I am the show's music journalist: I write my own questions and interview the talent for 15 to 30 minutes, and those interviews run in the same episodes as the performances. I hope to step into the EP role next semester. This show taught me what patience in production actually looks like. I did A&R research to fully lock in our shoot schedule, and helped my colleague Kyra Rubenstein learn the ropes behind talent booking and day of show managing. She has blossomed into booking artists on her own. As Technical Director I sat at the switcher during live shoots, cutting between 2 to 4 camera feeds in real time.",
        bullets: [
          "Progressed from camera operator to day of show manager to Technical Director and Talent Booker, and now music journalist",
          "Conducted A&R research to identify and fully book out the semester shoot schedule",
          "Interview the talent as the show's music journalist, writing my own questions for 15 to 30 minute conversations that run alongside the performances",
          "Mentored colleague Kyra Rubenstein in talent booking and day of show management",
          "Operated video switchboard cutting between 2 to 4 live camera feeds during shoots",
          "Managed end-to-end production workflow from outreach through final YouTube upload"
        ],
        tags: ["Live TV Production", "Technical Direction", "Multi-Camera Switching", "Talent Booking", "Music Journalism", "Interviewing", "Post-Production"]
      }
    },
    {
      id: 7,
      title: "LINEUP",
      role: "CO-CREATOR & PROJECT LEAD",
      roleShort: "CO-CREATOR / LEAD",
      type: "RUGBY TECH / RECRUITING",
      medium: "APP IN DEVELOPMENT",
      year: "2026",
      image: "assets/work/lineup/logo.svg",
      imageFit: "contain",
      logo: "assets/work/lineup/logo.svg",
      // DRAFT COPY: Jack to approve before this goes live. Open questions are listed in Portfolio/Ideas Backlog.md.
      showcase: "lineup",
      detail: {
        accent: "#5E93F5",
        accentRgb: "94, 147, 245",
        dates: "Mar 2026 to Present",
        location: "Syracuse, NY",
        description: "Lineup is a recruiting network for rugby, built for players of all ages and especially early development, the years that lead to college and pro play. Players build a real profile and coaches actually find them. Rugby comes first, with other sports to follow. It began as an AI film-analysis platform I built, using the Syracuse men's rugby team as a test. I co-created it and lead the project, from the pitch to the build, and in September I presented the MVP proposal to my two advisors. In October it grew into a three-sided network of players, coaches and programs.",
        bullets: [
          "Pitched the Lineup MVP in September 2026: a focused first version with links instead of uploads, and a \"who's viewed me\" feature that turns a directory into a network",
          "Began as an AI film-analysis tool: a computer-vision pipeline that detects every player, tracks body position, and writes coaching reports with AI agents",
          "Produced the 58-second Lineup pitch film in Remotion and designed the brand identity and proposal deck",
          "Expanded the plan into a three-sided network: players, coaches and programs, with a coaching openings board so coaches can apply to colleges, high schools and academies",
          "Tested the leading open-source detectors on real match footage to choose the vision model for automatic highlights",
          "Built on Next.js, Supabase and Vercel"
        ],
        tags: ["Product Strategy", "Network Design", "Computer Vision", "AI Agents", "Brand Design", "Sports Tech", "Video Production"]
      }
    },
    {
      id: 5,
      title: "UNCROWNED",
      role: "PRODUCTION INTERN",
      type: "SPORTS MEDIA",
      medium: "INTERNSHIP",
      year: "2026",
      image: "assets/work/uncrowned/thumbnail.webp",
      logo: "assets/work/uncrowned/crown-logo.png",
      link: "https://www.uncrowned.com",
      linkLabel: "Visit Uncrowned",
      link2: "https://www.youtube.com/@ArielHelwani",
      link2Label: "Ariel Helwani on YouTube",
      photo: "assets/work/uncrowned/first-interns-story.jpg",
      photoCaption: "Ariel's shoutout to the first-ever Uncrowned interns",
      photoTall: true,
      bodyPhotos: [
        { src: "assets/work/uncrowned/boys-in-the-back-crew.webp", caption: "With the crew of the Ariel Helwani Show" },
        { src: "assets/work/uncrowned/studio-crew.jpg", caption: "With GC and Ric from Boys in the Back", position: "center 15%" }
      ],
      detail: {
        accent: "#E8B400",
        accentRgb: "232, 180, 0",
        dates: "Summer 2026",
        location: "New York, NY",
        description: "This summer I worked in New York with Uncrowned, Ariel Helwani's combat sports media company, as a Production Intern on the Ariel Helwani Show. Day to day I helped the show with developing assets, handling courtesies, and small production stuff like camera work and whatever else came up. I also shadowed our Exec Producer, Graphics Producer, Technical Director, and Audio Engineer, and picked up something from every department. On Thursdays I got handed a mic for Boys in the Back and went on air anywhere from a few minutes to a full hour.",
        bullets: [
          "Helped develop assets, courtesies, and day-to-day production needs for the Ariel Helwani Show",
          "Supported other production tasks as needed",
          "Shadowed the Exec Producer, Graphics Producer, Technical Director, and Audio Engineer across departments",
          "Got air time weekly for Boys in the Back, up to an hour long"
        ],
        tags: ["SPORTS MEDIA", "PRODUCTION", "LIVE TV", "ON-AIR", "NYC"]
      }
    },
    {
      id: 6,
      title: "THE ESPYS",
      role: "TALENT ESCORT",
      type: "LIVE EVENTS",
      medium: "TALENT HANDLING",
      year: "2026",
      image: "assets/work/espys/thumbnail.webp",
      logo: "assets/work/espys/thumbnail.webp",
      link: "https://www.espn.com/espys/",
      linkLabel: "Visit The ESPYs",
      detail: {
        accent: "#C9302C",
        accentRgb: "201, 48, 44",
        dates: "July 15, 2026",
        location: "New York, NY",
        description: "On July 15, 2026 I worked as a Talent Escort at The ESPYs, ESPN's annual awards show honoring the best in sports. I was assigned to escort Kelis Armstrong, Julia Howe, and Samuel Phillips throughout the night, and spent the rest of the show moving around other talent as needed. Getting to work the full event and see a live production at that scale up close was one of the most exciting things I've done.",
        bullets: [
          "Escorted talent Kelis Armstrong, Julia Howe, and Samuel Phillips throughout the show",
          "Moved and assisted with additional talent across the event as needed",
          "Worked the full live broadcast, getting a firsthand look at production at a major scale"
        ],
        tags: ["LIVE EVENTS", "TALENT HANDLING", "BROADCAST", "NYC"]
      }
    },
    {
      id: 1,
      title: "M&H INC.",
      role: "TALENT REP",
      type: "A&R / MANAGEMENT",
      medium: "ARTIST SERVICES",
      year: "2026",
      image: "assets/work/mh-inc/thumbnail.svg",
      imageFit: "contain",
      screenBlend: true,
      logo: "assets/work/mh-inc/logo.jpeg",
      photo: "assets/work/mh-inc/photo2.jpg",
      photoCaption: "Myself with Nehru Madan at the UTA NYC offices pitching honestav",
      link: "https://open.spotify.com/artist/2iERIi50FwSNzNeT6j20K8?si=1Jc4MeznQ8CFODRMxWec4A",
      linkLabel: "Isabella Allon on Spotify",
      link2: "assets/work/mh-inc/uta-pitch-deck.pdf",
      link2Label: "View TRF 430 Pitch Deck",
      detail: {
        accent: "#3B82F6",
        accentRgb: "59, 130, 246",
        dates: "Jan 2026 to May 2026",
        location: "Syracuse, NY",
        description: "Co-founded with Nehru Madan through TRF 430, M&H Inc. was a student-run talent agency built around one idea: give artists what they need to move, and then get out of the way. Our client, Isabella Allon, won Song of the Year at the Otto Awards, shot a music video for her upcoming release, and on April 25th opened for West 22nd, a band with nearly one million monthly listeners on Spotify. While we worked with her, she grew by over 1,500 monthly listeners. We helped develop her creative vision, connect her to real opportunities, and make sure she stayed in full control of who she is. We also completed a full A&R pitch for potential client honestav to UTA representatives. The pitch was named the top in the class.",
        bullets: [
          "Co-founded agency with Nehru Madan through TRF 430: Artist Representation",
          "Signed and managed Isabella Allon, Otto Awards Song of the Year winner",
          "Facilitated music video shoot, two single releases, and live booking as opener for West 22nd (Apr 25, 2026)",
          "Completed A&R pitch for potential client honestav to UTA representatives. Named top pitch in the class"
        ],
        tags: ["Talent Management", "A&R Research", "Artist Development", "Live Booking", "Client Pitching"]
      }
    },
    {
      id: 4,
      title: "dormTALK PODCAST",
      role: "CO-PRODUCER",
      type: "PODCAST",
      medium: "MULTI-PLATFORM",
      year: "2024",
      image: "assets/work/dormtalk-podcast/thumbnail.png",
      logo: "assets/work/dormtalk-podcast/dormtalk%20logo.jpeg",
      link: "https://www.youtube.com/@dormtalk5755",
      linkLabel: "Watch on YouTube",
      detail: {
        accent: "#D4611C",
        accentRgb: "212, 97, 28",
        dates: "Sep 2023 to May 2024",
        location: "Syracuse, NY",
        description: "dormTALK started with a phone call from Tyler Gentry. He had the idea, and I helped him build it out, co-producing episodes in his apartment on south campus. I handled the creative side: visuals for Instagram and TikTok, captions that actually got people to stop scrolling, and filming and producing the episodes themselves. We also put out tinyDORM, our take on NPR's Tiny Desk, giving a stage to Syracuse student musicians. It was the first time I got to see what it looks like when good content connects with a real audience.",
        bullets: [
          "Co-produced podcast episodes filmed in-apartment with founder Tyler Gentry",
          "Created visuals, captions, and content for Instagram and TikTok",
          "Produced tinyDORM, a Tiny Desk-style series spotlighting Syracuse student artists"
        ],
        tags: ["Podcast Production", "Video Editing", "Social Media", "Content Strategy", "Visual Design"]
      }
    }
  ]
};

// ── The page: what the dots build, in order (stage.js draws these, dots.js animates them) ──
// sym: a picture in assets/dots/ (or "word:ONE|TWO" for lettering). short: a shorter stop on the scroll.
// demo.full opens the full-screen player; demo.href opens a link. story: opens the detail page for that project.
SITE_CONFIG.stage = {
  work: [
    { sym: "uu", title: "University Union", role: "Director of Social Media",
      text: "One of the biggest student-run entertainment organizations in the country. I lead its social team, and I still go out and shoot.",
      demo: { img: "uu-ask.jpg", mini: "uu-ask-mini.mp4", full: "uu-ask-full.mp4", label: "Watch the reel", tall: true },
      story: "UNIVERSITY UNION", storyLabel: "See the growth" },
    { sym: "otn", title: "Loud and Clear", role: "Music journalist",
      text: "A live music show on Orange Television Network. I started on camera, then booked the talent and cut the show as Technical Director. Now I interview the artists on screen.",
      demo: { img: "lac.jpg", mini: "lac-mini.mp4", full: "lac-full.mp4", label: "Watch the interview" },
      photo: ["assets/resume/otn-camera.webp", "Jack Hicks running a camera at a Loud and Clear shoot"],
      story: "LOUD AND CLEAR", storyLabel: "The full story" },
    { sym: "crown", title: "Uncrowned", role: "Production intern, summer 2026",
      text: "A summer in New York on the Ariel Helwani Show: assets, courtesies, camera work, and weekly air time on Boys in the Back.",
      demo: { img: "unc.jpg", mini: "unc-mini.mp4", full: "unc-full.mp4", label: "Watch the clip" },
      story: "UNCROWNED", storyLabel: "The full story" },
    { sym: "espys", title: "The ESPYs", role: "Talent escort, July 2026", short: true,
      text: "One live night in New York, getting talent where they needed to be on ESPN's awards show.",
      story: "THE ESPYS", storyLabel: "The full story" },
    { sym: "mh", title: "M&H Inc.", role: "Talent representative", short: true,
      text: "A student-run agency I co-founded with Nehru Madan. We repped Isabella Allon, Otto Awards Song of the Year winner.",
      demo: { img: "mh-deck.jpg", mini: "mh-deck.mp4", href: "assets/work/mh-inc/uta-pitch-deck.pdf", label: "See the pitch deck" },
      story: "M&H INC.", storyLabel: "The full story" },
    { sym: "dorm", title: "dormTALK", keepCase: true, role: "Co-producer", short: true,
      text: "A podcast filmed in a south campus apartment, plus tinyDORM, our stage for Syracuse student musicians.",
      demo: { img: "dorm-set.jpg", mini: "dorm-mini.mp4", full: "dorm-full.mp4", label: "Watch tinyDORM" },
      story: "dormTALK PODCAST", storyLabel: "The full story" }
  ],
  personal: [
    { sym: "lineup", title: "Lineup", role: "Co-creator and project lead",
      text: "A recruiting network for rugby. Players build a real profile, and coaches actually find them.",
      demo: { img: "lineup.jpg", mini: "lineup-mini.mp4", full: "../work/lineup/media/lineup-showcase.mp4", label: "Watch the film" },
      story: "LINEUP", storyLabel: "The case study" },
    { sym: "crates", title: "Crates", role: "Letterboxd for music",
      text: "Rate albums, build crates, and see what your friends are spinning. Live, with real users.",
      demo: { img: "crates.jpg", mini: "crates-mini.mp4", href: "https://crates-chi.vercel.app", label: "Open the app" },
      story: "crates", storyLabel: "How I built it" },
    { sym: "basement", title: "The Basement", role: "3D room you can walk around",
      text: "My own hangout, rebuilt in code. Pull a book off the shelf, put a record on, or play my games on the arcade machine.",
      demo: { img: "basement.jpg", mini: "basement-mini.mp4", full: "basement-trailer.mp4", label: "Watch the trailer" } },
    { sym: "trackz", title: "Trackz", role: "Browser game", short: true,
      text: "Pick a song and run it. Every obstacle lands on the beat, across five pixel-art worlds.",
      demo: { img: "trackz.jpg", mini: "trackz-mini.mp4", href: "game/index.html", label: "Play the game" } },
    { sym: "runlab", title: "Run Lab", role: "Training app", short: true,
      text: "Pulls every run from Strava, works out my paces, plans toward a race, and lines each run up with what I was listening to.",
      demo: { img: "runlab.jpg", alt: "Run Lab's race-time calculator", href: "https://hicksjack14.github.io/run-lab/", label: "Open the app" } }
  ],
  // Workflow tab (draft): how Jack builds. Each step's dot picture is assets/dots/wf-*.svg.
  // items: a numbered list under the text. chips: small tags.
  workflow: [
    { sym: "wf-capture", title: "It starts with a thought", role: "Capture", short: true,
      text: "Most ideas show up late at night on my phone. I send them to Yapper, an idea inbox I built. Every 30 minutes my Mac pulls them down, sorts them and files each one as a note. 391 ideas so far." },
    { sym: "wf-vault", title: "Everything lives in one place", role: "Memory", short: true,
      text: "My vault is one folder of plain text notes: projects, classes, ideas, plans and logs, 1,274 notes and counting. Every agent reads it before it starts, so nobody begins from zero." },
    { sym: "wf-hq", title: "One chat runs the rest", role: "Command", short: true,
      text: "Virgil HQ is the one place I talk. It doesn't build anything. It knows what every project is doing, sends my request where it belongs with my exact words attached, and brings back only what needs me." },
    { sym: "wf-leads", title: "A lead for every project", role: "Leads", short: true,
      text: "Each project has its own lead chat, 21 right now. A lead turns what I asked for into a written list of what \"done\" means before any work starts, then checks the work against it." },
    { sym: "wf-workers", title: "Workers do one job each", role: "Workers", short: true,
      text: "Leads hand single tasks to workers, often several at once. A worker does only its task, saves proof (a screenshot or the real file) and checks it line by line against my words. 444 proof files so far." },
    { sym: "wf-gate", title: "Nothing ships without my yes", role: "Approval", short: true,
      text: "Finished work lands on one approval list with its proof. The lead checks it first, so I only see work that's ready. I say yes or send it back in my own words. Publishing, pushing code and sending anything as me always wait for me." },
    { sym: "wf-ship", title: "Then it goes live", role: "Ship", short: true,
      text: "On a yes, the lead merges the work and I push it live myself. Everything in Work and Personal came through this, from Crates and Lineup to the Basement and this site.",
      chips: ["Claude Code", "Helper agents in parallel", "Obsidian vault", "TypeScript", "Python", "JavaScript", "Swift", "Next.js and React", "Three.js", "Remotion", "Postgres on Neon", "Vercel", "GitHub Pages", "ffmpeg", "Whisper on device"] },
    { sym: "wf-rules", title: "Rules I build by", role: "Rules", short: true,
      items: ["My exact words travel with every task.", "\"Done\" is written down before work starts.", "Every result comes with proof I can look at.", "Nothing posts, ships or gets pushed without my yes.", "Secrets stay on my machine.", "Agents earn freedom. Everyone starts at zero."] }
  ],
  // The resume's left side: logo on top, then this underneath. Keyed by the row's data-sym.
  // clip + poster (assets/demos/) loop silently. photos (assets/resume/). tall: upright picture. text: a line or two.
  resume: {
    uu: { clip: "uu-ask-mini.mp4", poster: "uu-ask.jpg", tall: true, text: "Asking people at the Involvement Fair who they want to see next. I co-lead content across every platform for a page of more than 12,500 followers." },
    crown: { photos: [["uncrowned-desk.webp", "Jack Hicks in the Ariel Helwani Show studio"], ["uncrowned-crew.webp", "Jack Hicks with the Boys in the Back crew"]], text: "On air weekly for Boys in the Back, plus shadowing across every department." },
    espys: { text: "Escorted talent through the whole live broadcast on July 15, 2026, and moved more of them where they needed to be all night. A close look at live TV at full scale." },
    mh: { clip: "mh-deck.mp4", poster: "mh-deck.jpg", text: "Pitching honestav to UTA in person in New York. I also ran the rollout of three singles for Isabella Allon." },
    otn: { clip: "lac-mini.mp4", poster: "lac.jpg", text: "Interviews I write myself, 15 to 30 minutes each. Before that I cut two to four cameras live and booked more than 10 artists." },
    olered: { text: "A five-story music venue and restaurant in Nashville. I guided guests through events and supported artists and VIPs during nights like Spotify House at CMA Fest." },
    dorm: { clip: "dorm-mini.mp4", poster: "dorm-set.jpg", text: "tinyDORM, our stage for Syracuse student musicians. This one is ÉTN & Friends, May 2024." },
    syracuse: { text: "The Newhouse School of Public Communications: Television, Radio and Film on the Entertainment Business track, with minors in Business and History." },
    claude: { badges: [["ai-fluency.webp", "AI Fluency: Framework and foundations", "81080c59d8e20fcc7dda607f29469fe4"], ["claude-101.webp", "Claude 101", "d87f14015d22756d1f3923aa4adf87b5"], ["claude-code-101.webp", "Claude Code 101", "5af755b728ffe8c85a0b3fb7bd252401"]], text: "Tap a badge to verify it." }
  }
};

// ── Lineup case study (redesign.js, mountShowcase) ─
SITE_CONFIG.showcases = {
  lineup: {
    timeline: [
      { when: "MAR 2026", title: "Lineup begins", text: "AI film analysis for rugby, shaped by five problems a coach sees every week." },
      { when: "MAY 2026", title: "The pitch film",  text: "A 58-second trailer, built in Remotion." },
      { when: "SEP 2026", title: "The network",     text: "Narrowed to one sport, one level, one clear user. Proposal presented." },
      { when: "OCT 2026", title: "Three sides",     text: "Programs and coaching openings added, and the vision model tested on real match footage." }
    ],
    lineup: {
      kicker: "CHAPTER 01 · NOW",
      name: "LINEUP",
      tagline: ["GET SEEN.", "GET RECRUITED."],
      sub: "A recruiting network for rugby, from early development to college and pro.",
      problem: "Recruiting is still word of mouth. Clips live in group chats and random links, players post and hope, and the tools that exist are built for reviewing film, not for discovery.",
      steps: [
        { t: "POST",           d: "A player builds a profile and links their clips" },
        { t: "GET DISCOVERED", d: "Coaches search by position, grad year and region" },
        { t: "CONNECT",        d: "The coach messages the player directly, in the app" }
      ],
      sides: [
        { k: "PLAYERS",  items: ["Build a real profile: position, grad year, stats, team", "Link clips you already have (Hudl, YouTube, Vimeo)", "See exactly which coaches and programs viewed you", "Message coaches, or get messaged first"] },
        { k: "COACHES",  items: ["Search and filter players by position, grad year and region", "Shortlist prospects and see who else is watching them", "Build a coach profile: experience, certifications, philosophy", "Apply to programs for coaching roles"] },
        { k: "PROGRAMS", items: ["An org page for your college, high school or academy", "Post coaching openings and review applicants", "Search and message coaches directly", "A verified badge so everyone knows it is real"] }
      ],
      watching: "Players know they're not shouting into the void. Coaches see real signal. That one feature is the difference between a listing site and a network.",
      scope: ["RUGBY FIRST", "ALL AGES", "EARLY DEVELOPMENT TO COLLEGE + PRO", "MORE SPORTS NEXT"],
      app: { src: "assets/work/lineup/media/lineup-showcase.mp4", poster: "assets/work/lineup/media/lineup-showcase-poster.jpg",
             steps: ["THE PROBLEM", "THREE SIDES", "POST", "GET DISCOVERED", "PROGRAMS", "SEE WHO'S WATCHING", "CONNECT", "AI TEST", "WHAT'S NEXT"], marks: [0, 9, 14, 19, 24, 30, 34, 37, 46] },
      legal: "Lineup: name, logo, lettering, concept and designs © 2026 Jack Hicks. All rights reserved. This page is a concept preview; sample names and data are fictional.",
      phase2: "Phase 2: upload raw match footage and computer vision cuts the highlights for you. The detection test is in chapter 03.",
      palette: [ { n: "NAVY", c: "#10203D" }, { n: "ICE BLUE", c: "#AFC6E9" }, { n: "AMBER", c: "#F2A93B" } ]
    },
    findings: {
      kicker: "CHAPTER 03 · THE AI TEST",
      tagline: ["WE TESTED THE BEST", "OPEN-SOURCE MODELS."],
      intro: "To cut highlights automatically, Lineup has to find every player in raw match footage. I ran the leading open-source detectors on a real Syracuse match clip, with the same tracker on the same Mac.",
      compare: { src: "assets/work/lineup/media/detect-compare.mp4", a: { n: "YOLO11m", l: "AGPL-3.0" }, b: { n: "RF-DETR SMALL", l: "APACHE 2.0" }, caption: "Same clip, same tracker. Amber is the coach, labeled by hand." },
      rows: [["PLAYERS PER FRAME", "19.2", "18.8"], ["SPEED ON A LAPTOP", "4.8 FPS", "8.2 FPS"], ["LICENSE", "AGPL-3.0 OR PAID", "APACHE 2.0"]],
      verdict: "Both find the same players. RF-DETR runs 1.7 times faster and has the cleaner license, so it is the pick.",
      caveat: "A by-eye comparison on one 5-second clip. There is no accuracy score yet; that needs a hand-labeled test set.",
      gapsLabel: "WHAT IT CANNOT DO YET",
      gaps: ["Boxes the coach and referee as players", "Track IDs switch in crowded moments", "The ball is not detected"],
      vetLabel: "CHECKED BEFORE IT RAN",
      vet: [{ n: 84, l: "PACKAGES SCANNED" }, { n: 4, l: "PATCHED" }, { n: 0, l: "KNOWN VULNS LEFT" }, { n: 2, l: "MODEL FILES CLEAN" }],
      vetNote: "A hash-pinned install in an isolated environment, with telemetry off.",
      roadLabel: "WHAT'S NEXT",
      road: [
        { t: "MVP", items: ["Player and coach profiles", "Search and filters", "Inbox and who viewed me"] },
        { t: "PROGRAMS", items: ["Org pages and rosters", "Coaching openings board", "Verified badges"] },
        { t: "AI HIGHLIGHTS", items: ["Auto-cut key moments", "Tell players, coaches and refs apart", "Fine-tune on rugby data"] }
      ],
      roadNote: "Concept stage. Nothing above is shipped yet."
    },
    vision: {
      kicker: "CHAPTER 02 · WHERE IT STARTED",
      name: "LINEUP VISION",
      tagline: ["IT STARTED WITH", "FILM ANALYSIS."],
      detectVideo: "assets/work/lineup/media/detect-rfdetr.mp4",
      intro: "Lineup began as an AI film-analysis platform for rugby, built with the Syracuse men's rugby team as a test. It taught me the sport's real problems, and its computer vision is what will power Lineup's Phase 2 highlights.",
      trailer: { src: "assets/work/lineup/media/lineup-pitch-film.mp4", poster: "assets/work/lineup/media/lineup-pitch-poster.jpg", caption: "The pitch film, 58 seconds, built in Remotion" },
      compare: { them: "HUDL", themPrice: "€10,000 / yr", themText: "Stores your footage.", us: "LINEUP", usText: "Watches it, then tells you what happened." },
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
      report: { who: "SU_09 · SCRUM-HALF · OFF-NINE PASS", text: "Knee bend of 179 degrees and a spine angle of 0 means SU_09 is standing fully upright while passing. That creates three problems: defenders can read an upright nine, there is no torque because the pass is all arm, and the ball is exposed to a strip. Encourage a lower base to generate torque and protect the ball." }
    }
  }
};
