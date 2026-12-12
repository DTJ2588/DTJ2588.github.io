/* ==========================================================================
   content/site.js: everything the platform says lives in this one file.

   How to edit
   - Change any text between the quotes, save, refresh the page.
   - A link left as "" shows as a dashed "soon" button until you add the URL.
   - Set  show: false  on any item to hide it without deleting it.
   - Put images in assets/img/ and PDFs in assets/docs/, then point to them here.
   - Published blog posts live in content/posts.js (the Studio updates it).
   You never need to touch the HTML or JavaScript files to update content.
   ========================================================================== */

window.SITE = {

  /* Address of the live site. Used for share links, canonical URLs and the Studio.
     Change it once you know your GitHub username, e.g. "https://danieljoseph2588.github.io". */
  siteUrl: "https://danieljoseph.uk",
  version: "0.2",

  profile: {
    name: "Daniel Joseph",
    headline: "Industrial & Product Designer · Creative Technologist",
    tagline: "I design hardware from first principle to working object: optics, electronics, enclosures, and the sound around them.",
    current: "System Development Engineer, AI & IoT · Tensei Data Net",
    location: "Fukui, Japan",
    relocation: "Open to relocation",
    openTo: "Open to industrial design, product design and R&D roles",
    photo: "assets/img/portrait.webp",
    email: "danieljoseph2588@gmail.com",

    /* Add a general master CV as assets/docs/cv.pdf and set the path here to show "Download CV" buttons. */
    cvPdf: "assets/docs/Daniel-Joseph-CV.pdf",
    portfolioPdf: "assets/docs/Daniel-Joseph-Industrial-Product-Design-Portfolio.pdf",
    creativeCvPdf: "assets/docs/Daniel-Joseph-Creative-CV.pdf",

    /* The "At a glance" column on the one-page profile. */
    glance: [
      { label: "Current", value: "Tensei Data Net, Fukui" },
      { label: "Education", value: "M.Eng, University of Fukui" },
      { label: "Engineering", value: "6+ years, instrumentation to IoT" },
      { label: "Languages", value: "English, Yoruba, Japanese (JLPT N4)" }
    ]
  },

  /* Professional links: shown on every page. Fill in GitHub, Substack and Medium when ready. */
  links: [
    { label: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/in/danieljoseph2588" },
    { label: "GitHub", icon: "github", url: "https://github.com/DTJ2588" },
    { label: "Substack", icon: "substack", url: "" },
    { label: "Medium", icon: "medium", url: "" }
  ],

  /* Creative links: shown on the Creative page and the profile. */
  creativeLinks: [
    { label: "SoundCloud", icon: "soundcloud", url: "https://soundcloud.com/dtj2588" },
    { label: "DeviantArt", icon: "deviantart", url: "https://www.deviantart.com/dmkr11" },
    { label: "Instagram", icon: "instagram", url: "https://www.instagram.com/ayotomiwa.88" }
  ],

  /* ---------- 3D landing page (index.html) ---------- */
  landing: {
    eyebrow: "Career platform",
    ctas: [
      { label: "View the portfolio", href: "portfolio/", primary: true },
      { label: "Visual CV", href: "cv.html" },
      { label: "One-page profile", href: "profile.html" }
    ],
    hint: "Drag to turn · click the baseplate to add a brick",

    /* The brick builds on the 3D baseplate. Each one links to a page.
       build: "tower" | "stairs" | "equalizer" | "pages" | "nameplate"
       at:    [column, row] of the build's corner on the 26 × 18 stud baseplate. */
    modules: [
      { id: "design", label: "Industrial design", note: "The working prototype", href: "design.html", build: "tower", at: [10, 1] },
      { id: "cv", label: "Visual CV", note: "Six years on one timeline", href: "cv.html", build: "stairs", at: [12, 8] },
      { id: "creative", label: "Creative tech", note: "Sound, score and film", href: "creative.html", build: "equalizer", at: [16, 4] },
      { id: "portfolio", label: "Portfolio", note: "Case studies and research", href: "portfolio/", build: "pages", at: [17, 11] },
      { id: "profile", label: "One-page profile", note: "The essentials, shareable", href: "profile.html", build: "nameplate", at: [5, 9] }
    ]
  },

  /* Headline numbers from the CV. */
  stats: [
    { value: "6+ yrs", label: "engineering, test and commissioning" },
    { value: "1,500+", label: "field instruments tested and commissioned" },
    { value: "3-axis", label: "3D vision system built and integrated" },
    { value: "2 yrs", label: "mechanical design and build (M.Eng)" },
    { value: "4", label: "CAD tools: SolidWorks, Creo, Fusion 360, AutoCAD" }
  ],

  about: [
    "I design hardware from first principle to working object. My M.Eng research at the University of Fukui built a real-time 3D shape-measurement device that sits inside a 3D printer and catches defects while the part is still printing.",
    "Before Japan, I spent nearly four years as an instrumentation engineer in Lagos, specifying, testing and deploying precision metering hardware across 1,500+ distribution transformers. I now develop connected sensing and IoT products at Tensei Data Net.",
    "Alongside engineering I work in sound, music, illustration and film. I trained in sound recording at EbonyLife Creative Academy and have composed, recorded and edited sound for short films in Lagos."
  ],

  /* Cards in the "Selected work" row of the one-page profile. */
  featured: [
    {
      kind: "Industrial design", title: "Real-time 3D measurement device", text: "A working prototype that scans 3D prints while they print.",
      href: "design.html", image: "assets/img/device-prototype.webp", alt: "The measurement device prototype with camera, microcontroller and fan labelled"
    },
    { kind: "Visual CV", title: "Experience and education", text: "Six years from grid-scale instrumentation to optical R&D.", href: "cv.html", thumb: "cv" },
    { kind: "Creative technology", title: "Sound, score and short film", text: "Foley, dialogue editing and an original score across eight productions.", href: "creative.html", thumb: "wave" },
    {
      kind: "PDF", title: "Product design portfolio", text: "The full case study as a five-page PDF.",
      href: "assets/docs/Daniel-Joseph-Industrial-Product-Design-Portfolio.pdf", image: "assets/img/brick-render.webp", alt: "CAD render of a building brick from the portfolio cover"
    }
  ],

  /* ---------- Portfolio (portfolio/index.html): the page reviewers open ----------
     Header, case studies, "Now and next", contact. Each case study opens with `media`
     (a YouTube video, an image, a SoundCloud player or a built-in diagram), then the
     problem, what I built, my role, the result and the tools.
     - show: false hides a case study.
     - media.youtube: paste a YouTube video id (the part after youtu.be/) to open with a
       video; leave "" to open with media.image instead. */
  portfolio: {
    pitch: "I design hardware from first principle to working object: optics, electronics, enclosures, and the sound around them.",
    pdf: "assets/docs/Daniel-Joseph-Portfolio.pdf",

    cases: [
      {
        id: "measurement", short: "3D measurement",
        kicker: "Research · M.Eng thesis",
        title: "Real-time 3D shape measurement for 3D-printing quality control",
        period: "University of Fukui · Optical Measurement Systems Laboratory (supervisor: Prof. Motoharu Fujigaki) · 2023–2025",
        media: {
          youtube: "D4pOtsXvhko",
          tag: "Research video · 32 s",
          title: "Warping defect, measured during the print",
          aspect: "674 / 720",
          image: "assets/img/hybrid-system.webp",
          alt: "The measurement device mounted on a 3D printer, next to the PC that records its point clouds",
          caption: "A warping defect, measured while the part prints, and the hybrid system that measured it: the fringe-projection device on the printer, streaming point clouds to a PC."
        },
        problem: "An FDM printer cannot see what it prints. Layer shifting, stringing and warping are usually found only after the print is finished, when the material and machine time are already spent; 3D measurement and 3D printing exist as separate technologies, with no feedback between them.",
        built: "A low-cost hybrid system that builds fringe-projection 3D measurement into an FDM printer: an industrial camera (720 × 540 px, 6.0 mm lens), a compact LED projector with a cylindrical lens array and a 1.0 mm grating, an RGB LED and a microcontroller, in a 110 × 110 × 200 mm instrument. The fringe is shifted by switching light sources instead of moving a grating, and depth comes from whole-space tabulation calibration, so the optical head has no moving parts. It captures full-colour point clouds of the part during the print.",
        role: "Building on the lab's light-source stepping and whole-space tabulation methods, I designed, built and integrated the instrument for the printer (housing, mounts, wiring and MCU control), designed the defect test artefacts, calibrated and evaluated the device, ran the quality-control experiments, and presented the work at IWAEM 2024 and DIA 2025.",
        result: "At six depths from 19.5 to 119.5 mm, the measured mean position was within 0.18 mm of the reference plane, with a standard deviation of 0.09–0.21 mm from a single image. In a four-step quality-control loop, the point cloud located a warping defect against the CAD model in CloudCompare and the reprint minimised it: the first half of a closed loop between measuring and making.",
        tools: ["Fringe projection", "Phase shifting", "Whole-space tabulation", "Industrial camera + MCU", "C++ (OpenGL, Open3D)", "Python", "CloudCompare", "Fusion 360", "FDM printing"],
        gallery: [
          { src: "assets/img/device-prototype.webp", caption: "The rig: camera, MCU, fan, line LED and cylindrical lens array (CLA)." },
          { src: "assets/img/portfolio/fpp-calibration-rig.jpg", caption: "Calibration: a reference plane stepped through the 120 mm measurement depth." },
          { src: "assets/img/portfolio/fpp-pointcloud-benchy.jpg", caption: "Point cloud of a calibration cube and a 3DBenchy, captured live." },
          { src: "assets/img/portfolio/fpp-pointcloud-star.jpg", caption: "Point cloud of a star test print in the quality-control experiment." },
          { src: "assets/img/portfolio/fpp-warp-deviation.jpg", caption: "CloudCompare: measured points against the CAD model of a warped U-shaped part." },
          { src: "assets/img/portfolio/fpp-feedback-loop.png", caption: "The proposed loop: CAD, print, measure in real time, record the point cloud, control quality." }
        ],
        models: [
          { src: "assets/models/defect-dataset-1.glb", name: "Defect test artefact", note: "From the defect dataset printed to provoke layer shifting, stringing and warping." },
          { src: "assets/models/warp-test-artefact.glb", name: "Warp specimen", note: "The U-shaped part measured in the deviation analysis above, 39.6 × 54.6 mm." }
        ],
        research: {
          items: [
            {
              kind: "Conference abstract · oral presentation", year: "2024",
              title: "Exploratory Research on 3D Shape Measurement Using Fringe Projection Method for Quality Control of FDM 3D Printed Objects",
              authors: "Daniel Joseph, Motoharu Fujigaki",
              venue: "IWAEM 2024, International Workshop on Advanced Experimental Mechanics for Students and Young Researchers · Osaka, November 2024",
              award: "Outstanding Oral Presentation award",
              pdf: "assets/docs/research/Joseph-Fujigaki-IWAEM2024-abstract.pdf"
            },
            {
              kind: "Workshop paper · in Japanese", year: "2025",
              title: "Real-time 3D shape measurement by fringe projection for quality control of 3D printed objects",
              original: "3Dプリンタ造形物の品質管理のための縞投影によるリアルタイム3D形状測定",
              authors: "Daniel Joseph, Motoharu Fujigaki",
              venue: "DIA 2025, Dynamic Image Processing for Real Application Workshop · March 2025",
              pdf: "assets/docs/research/Joseph-Fujigaki-DIA2025-paper-ja.pdf"
            },
            {
              kind: "Master's thesis", year: "2025",
              title: "Real-time 3D Shape Measurement Using Fringe Projection for Quality Control of 3D Printed Objects",
              authors: "Daniel Joseph",
              venue: "M.Eng, Human and Artificial Intelligent Systems · University of Fukui",
              pdf: "assets/docs/research/Joseph-MEng-thesis-2025.pdf"
            }
          ],
          photo: { src: "assets/img/portfolio/iwaem-2024-talk.jpg", caption: "Presenting the work at IWAEM 2024 in Osaka." }
        }
      },
      {
        id: "ibms", short: "iBMS AIoT", show: false,
        kicker: "AIoT platform · Tensei Data Net",
        title: "iBMS: intelligent buildings, launched in Lagos",
        period: "System Development Engineer, AI & IoT · Tensei Data Net, Fukui · 2025–now",
        media: { diagram: "ibms", caption: "Simplified system view: devices and sensors, IoT gateways, the iBMS cloud, and the editions built on it." },
        problem: "Hotels, offices and residential estates run locks, lighting, climate and security as separate systems, managed by hand. That costs staff time, wastes energy and gives guests and tenants little control.",
        built: "iBMS (Intelligent Building Management System) connects sensors and devices through IoT gateways to a cloud platform that automates rooms and buildings: contactless self check-in and room control for hotels, plus office, security and whole-building editions. I work across device and hardware selection, data acquisition, cloud architecture and on-device behaviour, engineered and tested as one system, and on the platform's application-security framework.",
        role: "System development engineer: hardware selection and integration, system design and verification, vulnerability management and application security. I also led the market-entry strategy for Nigeria.",
        result: "I took iBMS into Nigeria starting with hospitality in Lagos: market analysis and positioning, a localised campaign, then a partner programme with proposals for hotels and residential estates.",
        tools: ["IoT gateways", "Sensors and actuators", "Cloud architecture", "Data acquisition", "Application security (SAST)", "Go-to-market"]
      },
      {
        id: "product", short: "Product design",
        kicker: "Industrial product design",
        title: "Designing the instrument as a product",
        period: "Renders, prototypes and the final integrated device · 2023–2025",
        media: { image: "assets/img/projector-cad.webp", alt: "CAD render of the compact LED projector", caption: "Render: the custom 45 × 30 × 35 mm LED projector." },
        problem: "An instrument that lives inside a printer has to be small, stiff, cool and cheap. It must stay aligned beside a hot nozzle, and every part has to be printable or off the shelf.",
        built: "A 110 × 110 × 200 mm instrument: a custom LED projector with a cylindrical lens array, a camera and an MCU, first assembled on acrylic mounts for alignment, then fixed to an aluminium plate on the printer, with 3D-printed seats and brackets. Revisions simplified the assembly and cut part count and cost; materials were chosen on stiffness, heat and weight.",
        role: "I owned the design from CAD to printed part: projector, housings, mounts and seats in Fusion 360 and SolidWorks, verified with FEA, then printed and iterated in the lab.",
        result: "A working instrument installed in the printer, capturing full-colour point clouds during prints. The RGB LED seat in the viewer below is revision 5 of that part.",
        tools: ["Fusion 360", "SolidWorks", "FEA", "DFM/DFA", "FDM printing", "Acrylic and aluminium fabrication"],
        gallery: [
          { src: "assets/img/test-objects.webp", caption: "Test objects designed to induce layer shifting, stringing and warping." },
          { src: "assets/img/photographic-area.webp", caption: "Working distance and photographic area of the projector and camera." }
        ],
        models: [
          { src: "assets/models/rgb-led-seat-v5.glb", name: "RGB LED seat, revision 5", note: "3D-printed seat for the RGB LED, 47 × 10 × 3 mm." }
        ],
        links: [
          { label: "Full design case study", href: "design.html" },
          { label: "Product design portfolio (PDF)", href: "assets/docs/Daniel-Joseph-Industrial-Product-Design-Portfolio.pdf" }
        ]
      },
      {
        id: "instrumentation", short: "Instrumentation",
        kicker: "Instrumentation · industry and utilities",
        title: "Metering a city's grid: 1,500+ instruments across 11 districts",
        period: "Eko Electricity Distribution, Lagos · 2019–2023 · Nigerian Breweries–Heineken · 2017–2018",
        media: { diagram: "grid", caption: "What was measured, and what changed." },
        problem: "A distribution company cannot reduce what it cannot measure. Without accurate metering at each distribution transformer, technical, commercial and collection (ATC&C) losses could not be located, let alone recovered.",
        built: "Specified, commissioned and acceptance-tested precision energy metering from Itron, EDMI, Secure and Mojec on more than 1,500 distribution transformers in 11 districts, integrated with AMR/AMI telemetry. Before that, as a device engineer, I ran diagnostics, calibration and CT/PT testing on LV/HV instrumentation. At Heineken, I worked on Total Productive Maintenance of automated production lines: failure analysis, root-cause investigation and automation calibration through SAP.",
        role: "Grid Metering Engineer: I wrote the specifications manufacturers built to, owned field execution from installation to handover, diagnosed mechanical, electrical and communication faults, and led and trained more than 15 engineers.",
        result: "ATC&C losses fell to 15.56%, enabling more than ₦13bn in recovered revenue, and GIS asset tracking went network-wide. At Heineken, the work contributed to a ₦1.3bn reduction in stock value.",
        tools: ["Energy meters (Itron, EDMI, Secure, Mojec)", "AMR/AMI telemetry", "CT/PT testing", "Load balancing", "GIS asset tracking", "SAP (TPM)"]
      },
      {
        id: "film", short: "Film",
        kicker: "Film · art direction and sound",
        title: "Sound and art direction for Lagos short films",
        period: "Eight productions · 2019–2022",
        labels: { problem: "The brief" },
        media: { youtube: "LKeivpSTNdA", tag: "Short film · score and sound design", title: "BODMAS (2022)", caption: "BODMAS (2022), a 12-minute short about the pressure children face in school: original score and sound design." },
        problem: "Independent shorts in Lagos had to tell big stories on small budgets, so sound and production design carried much of the weight.",
        built: "The original score and sound design for BODMAS; dialogue editing, Foley and location recording for four 2021 shorts; assistant art direction and props for HER, which was screened to more than 1,000 girls in Lagos schools.",
        role: "Composer and sound designer · boom operator, Foley artist and dialogue editor · assistant art director and props master.",
        result: "Best Location Sound for A Psalm for Abigail (EbonyLife Creative Academy, 2021), and credits on eight productions.",
        tools: ["Pro Tools", "Ableton Live", "Location sound", "Foley", "Final Draft"],
        credits: true
      },
      {
        id: "music", short: "Music",
        kicker: "Music · Ableton Live",
        title: "Scores and tracks",
        period: "Composer and producer · SoundCloud",
        labels: { problem: "The brief" },
        media: { soundcloud: "https://soundcloud.com/dtj2588/sets/bodmas-original-score", caption: "BODMAS, original score." },
        problem: "Score a 12-minute film about the pressure children face in school, with music that serves the story.",
        built: "The BODMAS original score and independent tracks, written and produced in Ableton Live.",
        role: "Composer, producer and sound designer.",
        result: "The score is published as a set on SoundCloud alongside the film; more tracks are on my SoundCloud profile, below.",
        tools: ["Ableton Live", "Pro Tools", "Sound design"],
        tracks: ["https://soundcloud.com/dtj2588"]
      }
    ],

    now: {
      debut: {
        kicker: "Directorial debut · in pre-production",
        title: "震度 SHINDO (working title)",
        project: "Project AFTERSHOCK (余震)",
        text: "A short film I am writing and directing in Fukui. During an earthquake in neighbouring Ishikawa, a strong aftershock traps four international students in the University of Fukui library, and a safety briefing one of them almost ignored becomes their way out. A story of resilience, friendship, and the strength to rise, even when the earth shakes.",
        status: "Script readings, auditions and casting were held in Fukui in August and September 2026."
      },
      /* What I would build at the Media Lab, in my own words. */
      vision: {
        kicker: "What I would build at the Media Lab",
        title: "The City; The Body; The Hand",
        text: "The program in Media Arts and Sciences is one of the few places where research can be applicable across different mediums and where building is a form of thinking. I hope to work collaboratively across diverse groups."
      }
    }
  },

  /* ---------- Industrial product design (design.html) ---------- */
  design: {
    heading: "From a real measurement problem to a working device.",
    intro: "I take hardware from problem to working prototype: optics, electronics, enclosures and CAD, resolved into objects that can be manufactured.",
    title: "Real-time 3D shape measurement for 3D-printing quality control",
    meta: "Master's research · University of Fukui · Innovative Optical Measurement Systems Lab · 2023–2025",

    specs: [
      { label: "Camera", value: "720 × 540 px", note: "6.0 mm lens" },
      { label: "Projector", value: "45 × 30 × 35 mm", note: "custom LED, cylindrical lens array" },
      { label: "Envelope", value: "110 × 110 × 200 mm", note: "optics, MCU and cooling" },
      { label: "Depth range", value: "120 mm", note: "calibrated measurement depth" }
    ],

    leadImage: { src: "assets/img/device-prototype.webp", caption: "Device prototype: camera, microcontroller (MCU), fan, line LED and cylindrical lens array (CLA)." },

    problem: "3D shape measurement and 3D printing exist as separate technologies. When an FDM print drifts from its design through layer shifting, stringing or warping, the defect is usually caught only after material and time are wasted. There is no feedback loop between what is printed and what was intended.",
    designed: "A low-cost hybrid device that builds fringe-projection 3D measurement into a 3D printer. An industrial camera, a custom compact LED projector, a cylindrical lens array, an RGB LED and a microcontroller sit in a compact enclosure that mounts to the machine. It captures full-colour 3D point-cloud data of an object while it prints, at a fraction of the cost of commercial depth cameras.",

    /* "Inside the device": the layers of the schematic exploded view, top to bottom. Sizes are schematic, not to scale. */
    components: [
      { name: "Industrial camera", detail: "720 × 540 px sensor with a 6.0 mm lens, looking down at the print bed.", size: [34, 34, 30] },
      { name: "Housing and mounts", detail: "3D-printed housing and brackets, materials chosen on stiffness, heat and weight.", size: [96, 96, 8] },
      { name: "MCU control", detail: "Microcontroller that switches the LED array to step the fringe phase electronically.", size: [64, 44, 10] },
      { name: "Cooling fan", detail: "Keeps the LED projector thermally stable during long prints.", size: [38, 38, 14] },
      { name: "RGB line LED array", detail: "Light-source stepping replaces a moving grating, so the optical head has no moving parts.", size: [74, 26, 10] },
      { name: "Cylindrical lens array", detail: "Custom compact projector, 45 × 30 × 35 mm, for high-speed fringe projection.", size: [74, 52, 22] },
      { name: "Printer mount", detail: "Fixes the 110 × 110 × 200 mm instrument to the printer so it travels with the 3-axis motion platform.", size: [104, 104, 8] }
    ],

    /* How the project ran, start to finish. */
    process: [
      { step: "Frame the problem", text: "FDM defects are found after the print. Measure during the print instead." },
      { step: "Concept and optics", text: "Fringe projection with a custom LED projector and cylindrical lens array." },
      { step: "CAD and FEA", text: "Housing, projector and mounts modelled in Fusion 360; designs verified with FEA." },
      { step: "Prototype and iterate", text: "3D-printed revisions that simplified the assembly and cut part count and cost." },
      { step: "Calibrate", text: "Whole-space tabulation with a reference plane stepped across a 120 mm depth." },
      { step: "Validate", text: "Test artefacts induced layer shifting, stringing and warping; deviation measured against CAD." }
    ],

    gallery: [
      { src: "assets/img/hybrid-system.webp", caption: "The integrated hybrid system, capturing during a print." },
      { src: "assets/img/projector-cad.webp", caption: "Custom compact LED projector, 45 × 30 × 35 mm (CAD)." },
      { src: "assets/img/photographic-area.webp", caption: "Distance to screen and photographic area." },
      { src: "assets/img/test-objects.webp", caption: "Test objects designed to induce layer shifting, stringing and warping." }
    ],

    decisions: [
      { title: "No moving parts", text: "The fringe is shifted electronically by stepping the light source, so there is no grating to drive, align or wear." },
      { title: "Materials on evidence", text: "Printed housing and mounts selected on stiffness, heat and weight, so the optics stay aligned near a hot nozzle." },
      { title: "Fewer parts, lower cost", text: "Successive revisions simplified the assembly and cut part count and cost, applying DFM/DFA." },
      { title: "Compact envelope", text: "110 × 110 × 200 mm, small enough to mount on and travel with the printer's 3-axis motion platform." }
    ],

    role: [
      "Owned the industrial design: optical and electronic architecture, the custom LED projector, enclosure and printer mounts (CAD to 3D print).",
      "Built the fringe-projection measurement pipeline and calibration, and evaluated phase maps and accuracy.",
      "Engineered a cylindrical lens array for high-speed projection, achieving full-colour, real-time point-cloud capture.",
      "Shifted the fringe electronically with a switched LED array instead of a moving grating, removing a wear-prone mechanism from the optical head.",
      "Integrated the device into the printer to capture defects during printing."
    ],

    tools: ["Fusion 360", "SolidWorks", "AutoCAD", "FEA", "FDM printing", "Industrial camera + MCU", "Python", "Structured light", "CloudCompare", "FRED optical"],

    outcome: "A working, low-cost prototype that captures real-time, full-colour 3D data during printing: the foundation for a closed loop between measurement and manufacturing."
  },

  /* ---------- Creative technology (creative.html) ---------- */
  creative: {
    heading: "Sound, score, illustration and film.",
    intro: "I tell stories through art, music, animation and film. It started in childhood, copying the illustrations in comic books, and grew into sound recording and music production after a course at EbonyLife Creative Academy in 2021.",
    facts: [
      { label: "Award", value: "Best Location Sound, A Psalm for Abigail (2021)" },
      { label: "Training", value: "Sound Recording and Production for Film and TV, EbonyLife Creative Academy (2021)" },
      { label: "Tools", value: "Ableton Live · Pro Tools · Adobe Illustrator · Final Draft" }
    ],

    /* Featured media. Videos load only when someone presses play (faster page, no tracking until then).
       youtube: the video id from the YouTube link. soundcloud: the full track or playlist link. */
    media: [
      {
        title: "BODMAS", year: 2022, role: "Composer & sound designer",
        text: "A 12-minute short about the pressure children face in school. I wrote the original score and designed the sound.",
        youtube: "LKeivpSTNdA", soundcloud: "https://soundcloud.com/dtj2588/sets/bodmas-original-score"
      },
      {
        title: "HER", year: 2019, role: "Assistant art director & props master",
        text: "Screened to more than 1,000 girls in Lagos schools.",
        youtube: "r77SvsBHSXA"
      }
    ],

    /* Short films, newest first. `watch` and `listen` are optional links. */
    films: [
      {
        year: 2022, title: "BODMAS", role: "Composer & sound designer", note: "12-minute short about the pressure children face in school.",
        watch: "https://youtu.be/LKeivpSTNdA", listen: "https://soundcloud.com/dtj2588/sets/bodmas-original-score"
      },
      { year: 2021, title: "When The Living is Dead", role: "Dialogue editor & Foley artist", watch: "https://bit.ly/3BwdDPf" },
      { year: 2021, title: "Freedom Come", role: "Foley artist & recordist", watch: "https://bit.ly/3BxUdcG" },
      { year: 2021, title: "A Different Path", role: "Foley artist & recordist", watch: "https://bit.ly/3LvAD5p" },
      { year: 2021, title: "A Psalm for Abigail", role: "Boom operator & Foley artist", award: "Best Location Sound", watch: "https://bit.ly/3f6jyCW" },
      { year: 2019, title: "Ireti (When Love is Pain)", role: "Production assistant", watch: "https://bit.ly/3qTibu5" },
      { year: 2019, title: "HER", role: "Assistant art director & props master", note: "Screened to more than 1,000 girls in Lagos schools.", watch: "https://youtu.be/r77SvsBHSXA" },
      { year: 2019, title: "The WeddingTV & LuMotions", role: "Cinematography & editing trainee", note: "Corporate video." }
    ],

    /* Artwork tiles. Add images to assets/img/art/ and list them here, e.g.
       { src: "assets/img/art/piece.webp", title: "Title", url: "https://www.deviantart.com/dmkr11/art/..." } */
    art: []
  },

  /* ---------- Visual CV (cv.html) ---------- */
  cv: {
    heading: "Six years from grid-scale instrumentation to optical R&D.",
    intro: "Mechanical and product design for sensing hardware, backed by six years of instrumentation, automation and commissioning in the field."
  },

  /* The brick timeline. Dates are "YYYY" or "YYYY-MM"; use "now" for a current role.
     `short` is the label on the brick; the full title shows when the brick is selected.
     Bricks that overlap in the same lane stack on top of each other. */
  timeline: {
    from: 2012,
    to: 2027,
    lanes: [
      { id: "edu", label: "Education" },
      { id: "eng", label: "Engineering" },
      { id: "rnd", label: "Research & design" },
      { id: "art", label: "Creative" }
    ],
    items: [
      { lane: "edu", start: "2012", end: "2016", short: "B.Eng · KNUST", title: "B.Eng Instrumentation Engineering", org: "KNUST, Ghana" },
      { lane: "edu", start: "2023", end: "2025", short: "M.Eng · Fukui", title: "M.Eng Human & Artificial Intelligent Systems", org: "University of Fukui, Japan" },
      { lane: "eng", start: "2015-07", end: "2015-09", short: "ExxonMobil", title: "Civil Engineering Intern", org: "ExxonMobil, Nigeria" },
      { lane: "eng", start: "2017-07", end: "2018-04", short: "Heineken", title: "Engineering & TPM Intern", org: "Nigerian Breweries–Heineken" },
      { lane: "eng", start: "2019-07", end: "2021-03", short: "Eko · Devices", title: "Programming & Device Engineer", org: "Eko Electricity Distribution, Lagos" },
      { lane: "eng", start: "2021-03", end: "2023-03", short: "Eko · Grid metering", title: "Grid Metering Engineer", org: "Eko Electricity Distribution, Lagos" },
      { lane: "eng", start: "2025-04", end: "now", short: "Tensei Data Net", title: "System Development Engineer, AI & IoT", org: "Tensei Data Net, Fukui" },
      { lane: "rnd", start: "2023", end: "2025", short: "3D measurement device", title: "Real-time 3D measurement device", org: "Optical Measurement Systems Lab", href: "design.html" },
      { lane: "rnd", start: "2024-09", end: "2024-09", short: "EssilorLuxottica", title: "STEM Engineering Intern, Product Design", org: "EssilorLuxottica, Japan" },
      { lane: "art", start: "2019", end: "2019", short: "Film sets", title: "HER · Ireti · WeddingTV", org: "Art direction, production and camera", href: "creative.html" },
      { lane: "art", start: "2021", end: "2021", short: "EbonyLife", title: "Sound Recording for Film and TV", org: "EbonyLife Creative Academy" },
      { lane: "art", start: "2021", end: "2021", short: "4 short films", title: "Four short films: Foley, boom, dialogue", org: "Best Location Sound award", href: "creative.html" },
      { lane: "art", start: "2022", end: "2022", short: "BODMAS", title: "BODMAS: score and sound design", org: "Composer & sound designer", href: "creative.html" }
    ]
  },

  /* Detailed experience, newest first. */
  experience: [
    {
      role: "System Development Engineer, AI & IoT", org: "Tensei Data Net", place: "Fukui, Japan", start: "Apr 2025", end: "Present",
      points: [
        "Design, integrate and verify connected sensing and IoT systems: device hardware selection, data acquisition, cloud architecture and on-device behaviour, engineered and tested as one system.",
        "Built a multi-layered market-entry strategy for iBMS, the company's IoT platform, in emerging African markets, starting with hospitality in Lagos.",
        "Develop IoT-based system design and the web-application security framework: vulnerability management, application security and performance."
      ]
    },
    {
      role: "M.Eng researcher, Optical Measurement", org: "University of Fukui", place: "Fukui, Japan", start: "2023", end: "2025",
      points: [
        "Designed, built and iterated a compact (110 × 110 × 200 mm) fringe-projection 3D measurement instrument for a 3-axis motion platform: 3D-printed housing and mounts, industrial camera, custom RGB-LED projector and MCU control.",
        "Calibrated by whole-space tabulation across a 120 mm depth and implemented light-source stepping, so the instrument has no moving parts.",
        "Quantified layer misalignment, stringing and warping against nominal CAD geometry in CloudCompare. Thesis delivered and defended."
      ],
      more: { label: "See the case study", href: "design.html" }
    },
    {
      role: "STEM Engineering Intern, Product Design & Manufacturing", org: "EssilorLuxottica", place: "Japan", start: "Sep 2024", end: "Sep 2024",
      points: ["Supported product design optimisation and manufacturing workflow improvement in precision optics, contributing to shorter design-iteration cycles."]
    },
    {
      role: "Grid Metering Engineer, Instrumentation & Commissioning", org: "Eko Electricity Distribution", place: "Lagos, Nigeria", start: "Mar 2021", end: "Mar 2023",
      points: [
        "Specified, commissioned and acceptance-tested precision metering from Itron, EDMI, Secure and Mojec across 11 districts and 1,500+ distribution transformers; wrote the technical specifications manufacturers delivered to.",
        "Owned field execution end to end: fault diagnosis on installed instruments, calibration and compliance testing, AMR/AMI telemetry integration and handover.",
        "Led and trained 15+ engineers. Losses (ATC&C) fell to 15.56% and more than ₦13bn was recovered; rolled out GIS asset tracking network-wide."
      ]
    },
    {
      role: "Programming & Device Engineer", org: "Eko Electricity Distribution", place: "Lagos, Nigeria", start: "Jul 2019", end: "Mar 2021",
      points: ["Diagnostics, calibration and performance testing of LV/HV instrumentation (CT/PT testing, load balancing); AMR/AMI deployment with external partners through installation and handover."]
    },
    {
      role: "Engineering & TPM Intern", org: "Nigerian Breweries–Heineken", place: "Nigeria", start: "Jul 2017", end: "Apr 2018",
      points: ["Total Productive Maintenance on automated production machinery: failure analysis, root-cause investigation and automation calibration through SAP; contributed to a ₦1.3bn stock-value reduction."]
    },
    {
      role: "Civil Engineering Intern, Real Estate & Facilities", org: "ExxonMobil", place: "Nigeria", start: "Jul 2015", end: "Sep 2015",
      points: ["HVAC performance monitoring and wastewater-treatment evaluation, with engineering documentation."]
    }
  ],

  /* Core competencies from the CV. */
  competencies: [
    { title: "Mechanical design & CAD", text: "Parametric parts and assemblies in SolidWorks, Creo and Fusion 360; fabrication drawings with GD&T; DFM/DFA; iteration to cut part count and cost." },
    { title: "Simulation, testing & validation", text: "FEA for design verification; calibration and verification protocols; accuracy across a calibrated volume; acceptance testing of 1,500+ instruments." },
    { title: "Prototyping & workshop", text: "FDM 3D printing, CNC machining, laser cutting and drill-press work; mechanical assembly and wiring; drawing-to-part liaison with the workshop." },
    { title: "Materials & manufacturing", text: "Material selection for printed parts on stiffness, heat and weight; FDM process behaviour and defect modes (ISO/ASTM 52900); TPM on production machinery." },
    { title: "Mechatronic integration", text: "Camera, custom LED projector and MCU electronics integrated with a 3-axis motion platform and commissioned as one system." },
    { title: "Vision, software & troubleshooting", text: "Structured-light 3D measurement, point clouds and CAD-deviation analysis; Python, C++, Linux and Git; fault diagnosis on installed equipment." }
  ],

  /* Tools, grouped. Each group becomes a row of bricks. */
  toolbox: [
    { group: "CAD & drawing", items: ["SolidWorks", "Creo", "Fusion 360", "AutoCAD", "GD&T"] },
    { group: "Analysis", items: ["FEA", "CloudCompare", "FRED optical", "Structured light"] },
    { group: "Making", items: ["FDM 3D printing", "CNC machining", "Laser cutting", "Electronics & MCU"] },
    { group: "Code", items: ["Python", "C++", "Linux", "Git"] },
    { group: "Creative", items: ["Ableton Live", "Pro Tools", "Adobe Illustrator", "Final Draft"] }
  ],

  education: [
    { title: "M.Eng, Human and Artificial Intelligent Systems", detail: "University of Fukui, Japan · 2023–2025" },
    { title: "B.Eng, Instrumentation Engineering", detail: "KNUST, Ghana · 2012–2016" },
    { title: "Sound Recording and Production for Film and TV", detail: "EbonyLife Creative Academy · 2021" }
  ],

  certifications: [
    "Project Management Professional (PMP)",
    "QA/QC",
    "HSE Levels 1–3",
    "IoT-Based System Design",
    "Innovation Through Design: Think, Make, Break, Repeat",
    "Google Cloud skill badges",
    "Energy Transition: Innovation Towards a Low-Carbon Future"
  ],

  awards: [
    "Outstanding Oral Presentation by Students and Young Researchers, International Workshop on Advanced Experimental Mechanics for Students and Young Researchers",
    "Certificate of Recognition for International Activities, University of Fukui",
    "Best Location Sound, A Psalm for Abigail, EbonyLife Creative Academy (2021)"
  ],

  /* level: 1 to 5 studs. */
  languages: [
    { name: "English", level: 5, note: "Native" },
    { name: "Yoruba", level: 5, note: "Native" },
    { name: "Japanese", level: 2, note: "JLPT N4 · working environment" },
    { name: "German", level: 1, note: "Beginner · working towards B2" }
  ],

  /* Short skill list for the one-page profile. */
  skills: [
    { group: "Design & CAD", items: ["Industrial design", "Product design", "SolidWorks", "Fusion 360", "DFM/DFA", "GD&T"] },
    { group: "Measurement & optics", items: ["Fringe projection", "Computer vision", "Point clouds", "CloudCompare"] },
    { group: "Making & code", items: ["3D printing", "CNC", "Electronics & MCU", "Python", "C++"] },
    { group: "Creative", items: ["Sound design", "Foley", "Composition", "Illustration"] }
  ],

  /* Current and future projects. Status: "Completed", "In progress", "Next", "Exploring". */
  projects: [
    {
      status: "In progress", title: "震度 SHINDO, a short film", year: "2026",
      text: "My directorial debut, in pre-production in Fukui: four international students, one strong aftershock.", link: { label: "Now and next", href: "portfolio/#now" }
    },
    {
      status: "Next", title: "Closed-loop print correction", year: "Proposed",
      text: "Feeding the measured point cloud back to the printer so defects are corrected mid-print: the feedback loop proposed at the end of my M.Eng research."
    },
    {
      status: "Completed", title: "Real-time 3D measurement device", year: "2025",
      text: "Fringe-projection scanner built into an FDM printer.", link: { label: "Case study", href: "design.html" }
    },
    {
      status: "Exploring", title: "Kanji smart glasses", year: "Concept",
      text: "Glasses that recognise kanji and show furigana for learners of Japanese.", show: false
    }
  ],

  /* ---------- Writing (writing.html) ---------- */
  writing: {
    heading: "Notes on design and making.",
    intro: "Essays on design, measurement and making, written here first and shared to LinkedIn, Medium and Substack.",
    topics: ["Measurement & quality", "Design for manufacture", "Creative technology", "Engineering career"],
    /* Your Substack address, e.g. "https://danieljoseph.substack.com". Enables the Subscribe button and the Studio's editor link. */
    substackUrl: ""
  },

  contact: {
    heading: "Let's design the next product together.",
    note: "Fukui, Japan · open to relocation"
  },

  /* Starting values for the Writing Studio (studio.html). They are used once, the first time the
     Studio opens in a browser; after that the Studio keeps its own copy. */
  studioDefaults: {
    pillars: [
      { name: "Measurement & quality", color: "#2148df" },
      { name: "Design for manufacture", color: "#0e9aa7" },
      { name: "Creative technology", color: "#7a5af8" },
      { name: "Engineering career", color: "#0b1f7a" }
    ],
    keywords: ["industrial design", "product design", "mechanical design", "3D printing", "quality control", "fringe projection", "optical measurement", "DFM", "IoT", "sound design"],
    hashtags: ["#IndustrialDesign", "#ProductDesign", "#3DPrinting", "#QualityControl", "#Metrology", "#DFM", "#IoT", "#SoundDesign"],
    targetRoles: ["Industrial designer", "Product design engineer", "Mechanical design engineer (robotics)", "R&D engineer, optics and metrology"],
    proofPoints: [
      "Designed and built a real-time 3D measurement device (110 × 110 × 200 mm) that scans FDM prints during printing",
      "Commissioned and acceptance-tested 1,500+ field instruments across 11 districts",
      "Led 15+ engineers; losses (ATC&C) fell to 15.56% and ₦13bn+ was recovered",
      "6+ years across instrumentation, automation and commissioning",
      "Best Location Sound award, A Psalm for Abigail (2021)"
    ],
    variants: [
      { audience: "Industrial & product design", headline: "Industrial & Product Designer · Creative Technologist | Hardware from first principle to working prototype" },
      { audience: "Mechanical design / robotics", headline: "Mechanical Design Engineer for robotic and automated hardware | SolidWorks · Creo · Fusion 360 | M.Eng" },
      { audience: "Sound for film", headline: "Sound designer and composer for film | Foley, dialogue editing, original score" }
    ]
  },

  /* Review mode (on while the site is frozen for applications):
     - showStudioLink: the "Writing studio" link in the footer.
     - showPendingLinks: false leaves out links with no URL yet, instead of dashed "soon" buttons.
     - hiddenPages: pages left out of the menu (the Writing page returns once there are posts). */
  showStudioLink: false,
  showPendingLinks: false,
  hiddenPages: ["writing"]
};
