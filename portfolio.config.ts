export const portfolioConfig = {
    // =========================================================
    // METADATA
    // =========================================================

    metadata: {
        version: "1.0.0",
        owner: "Jayendra Patel",
        lastUpdated: "2026-12-17",
    },

    // =========================================================
    // PERSONAL INFORMATION
    // =========================================================

    personal: {
        firstName: "Jayendra",

        lastName: "Patel",

        fullName: "Jayendra Patel",

        role: "Full Stack Engineer",

        tagline:
            "Building scalable backend systems, distributed architectures, and production-grade web applications.",

        intro:
            "I build backend-heavy full-stack systems focused on scalable APIs, real-time workflows, distributed processing, AI integrations, and production-style deployment.",

        location: "Jabalpur, Madhya Pradesh, India",

        email: "jayendra.patel.dev@gmail.com",

        phone: "+91-9201693213",

        avatar: "/assets/profile/profile.png",

        heroIllustration: "/assets/profile/hero.png",

        resume: "/assets/resume/resume.pdf",

        openToWork: true,
    },

    // =========================================================
    // HERO
    // =========================================================

    hero: {
        greeting: "Hi, I'm",

        role: "Full Stack Engineer",

        primaryButton: {
            text: "View Projects",

            link: "#projects",
        },

        secondaryButton: {
            text: "Download Resume",

            link: "/assets/resume/resume.pdf",
        },

        terminalAnimation: [
            "Backend Development",
            "Problem Solving",
            "System Design",
            "Building Scalable Products",
        ],
    },

    // =========================================================
    // ABOUT
    // =========================================================

    about: {
        heading: "Building digital solutions that create real impact.",

        description:
            "I'm passionate about backend engineering, distributed systems, scalable architectures, AI applications, competitive programming, and building products that solve real-world problems.",

        cards: [
            {
                title: "2+",

                subtitle: "Years Coding",
            },

            {
                title: "ICPC 2026",

                subtitle: "Asia West Regionalist",
            },

            {
                title: "1750+",

                subtitle: "Problems Solved",
            },

            {
                title: "Winner",

                subtitle: "HackCrux 2025",
            },
        ],
    },

    // =========================================================
    // SOCIAL LINKS
    // =========================================================

    socials: {
        github: {
            username: "Jyndr",

            url: "https://github.com/Jyndr",
        },

        linkedin: {
            url:
                "https://linkedin.com/in/jayendra-patel-5272b232b",
        },

        codolio: {
            username: "Jyndr_23",

            url:
                "https://codolio.com/profile/Jyndr_23",
        },

        leetcode: {
            username: "jyndr_",

            url: "https://leetcode.com/u/jyndr_/",
        },

        codeforces: {
            username: "jatin_23",

            url: "https://codeforces.com/profile/jatin_23",
        },

        twitter: "https://x.com/jyndr_1",

        instagram: "",

        youtube: "",

        portfolio: "",
    },

    // =========================================================
    // NAVIGATION
    // =========================================================

    navigation: [
        {
            title: "About",

            href: "#about",
        },

        {
            title: "Achievements",

            href: "#achievements",
        },

        {
            title: "LeetCode & GitHub",

            href: "#leetcode",
        },

        {
            title: "Projects",

            href: "#projects",
        },

        {
            title: "Skills",

            href: "#tech",
        },

        {
            title: "Contact",

            href: "#contact",
        },
    ],

    // =========================================================
    // GITHUB
    // =========================================================

    github: {
        username: "Jyndr",

        profile:
            "https://github.com/Jyndr",

        fetchStats: true,

        fetchHeatmap: true,

        fetchLanguages: true,

        fetchPinnedRepositories: true,

        fetchRecentActivity: true,

        fetchContributionGraph: true,
    },

    // =========================================================
    // LEETCODE
    // =========================================================

    leetcode: {
        username: "jyndr_",

        profile: "https://leetcode.com/u/jyndr_/",

        fetchHeatmap: true,

        fetchContestHistory: true,

        fetchBadges: true,

        fetchRecentSubmissions: true,

        fetchSolvedStats: true,
    },

    // =========================================================
    // PROBLEM SOLVING
    // =========================================================

    problemSolving: {
        totalSolved: 1750,

        codingDays: 630,

        contestsParticipated: 130,

        leetcode: {
            maxRating: 1714,

            rank: "Knight",

            profile: "TODO",
        },

        codeforces: {
            maxRating: 1225,

            rank: "Pupil",

            profile: "TODO",
        },
    },

    // =========================================================
    // ACHIEVEMENTS
    // =========================================================

    achievements: [
        {
            title: "ICPC Asia West Regionalist",

            shortTitle: "ICPC Asia West",

            badge: "Regionalist",

            organization: "Amritapuri Onsite",

            year: "2026",

            description:
                "Qualified for and competed in the ICPC Asia West Regional Contest at the Amritapuri Onsite site.",

            certificate: "",

            image: "",
        },

        {
            title: "Winner — HackCrux 2025",

            shortTitle: "HackCrux 2025",

            badge: "Winner",

            organization: "LNMIIT Jaipur",

            year: "2025",

            description:
                "Led a four-member team to first place among 90+ teams by building a real-time disaster information aggregation platform.",

            certificate:
                "https://verification.givemycertificate.com/v/ace727b1-862f-4180-a536-e784b00f1f13",

            image:
                "/assets/certificates/hackcrux.png",
        },
    ],
    // =========================================================
    // FEATURED PROJECTS
    // =========================================================

    featuredProjects: [
        {
            id: "cloud-video-storage",

            featured: true,

            order: 1,

            title: "Cloud Video Storage Platform (S3-like)",

            shortTitle: "Cloud Storage",

            category: "Distributed Backend",

            status: "Completed",

            year: "2026",

            image: "/assets/projects/cloud-storage.png",

            github: "https://github.com/Jyndr/Cloud-video-storage-platform",

            live: "https://cloud-video-storage-platform.vercel.app/",

            demoVideo: "",

            summary:
                "S3-inspired cloud video storage system with three simulated zones, quorum-based writes, Reed–Solomon erasure coding, resumable parallel multipart uploads with SHA-256 verification, asynchronous Kafka/Redis processing, and adaptive HLS streaming.",

            problem:
                "Large media storage systems require fault-tolerant data durability across failure zones, integrity-verified resumable uploads, scoped access control, and non-blocking transcoding pipelines.",

            solution:
                "Architected an S3-like storage engine with quorum writes, Reed–Solomon erasure coding, SHA-256 multipart upload verification, presigned URLs, and Kafka/Redis asynchronous HLS video processing containerized with Docker.",

            techStack: [
                "Node.js",
                "Express.js",
                "MongoDB",
                "Redis",
                "Apache Kafka",
                "Docker",
                "HLS",
            ],

            highlights: [
                "Three simulated availability zones with quorum-based writes and Reed–Solomon erasure coding.",
                "Resumable parallel multipart uploads with SHA-256 integrity verification.",
                "Presigned URLs and scoped API keys for secure media access.",
                "Kafka and Redis asynchronous video processing with adaptive HLS streaming.",
                "Docker containerization and backend deployment on Render.",
            ],

            architecture: [
                "API Gateway & Scoped Auth",
                "Quorum Write Coordinator",
                "Reed–Solomon Erasure Coder",
                "Kafka Event Queue",
                "Redis Cache",
                "Adaptive HLS Streaming",
            ],

            learnings: [
                "Fault-Tolerant Storage",
                "Erasure Coding & Quorums",
                "Resumable Multipart Uploads",
                "Adaptive HLS Streaming",
            ],

            gallery: [
                "/assets/projects/storage/1.png",
                "/assets/projects/storage/2.png",
            ],

            caseStudy: {
                whatItSolves:
                    "Provides fault-tolerant, integrity-verified object storage and adaptive HLS video streaming.",

                whatIBuilt:
                    "Three-zone quorum storage, Reed–Solomon recovery, resumable SHA-256 multipart uploads, presigned URLs, scoped API keys, and async Kafka/Redis HLS processing.",

                howIBuiltIt:
                    "Node.js, Express.js, MongoDB, Redis, Apache Kafka, Docker, and HLS deployed on Render.",
            },
        },

        {
            id: "gpt-backend-platform",

            featured: true,

            order: 2,

            title: "ChatGPT — Full-Stack AI Chat Application",

            shortTitle: "ChatGPT AI",

            category: "Full Stack / AI",

            status: "Completed",

            year: "2026",

            image: "/assets/projects/chatgpt-app.png",

            github: "https://github.com/Jyndr/ChatGPT",

            live: "https://chat-gpt-opal-mu.vercel.app/",

            demoVideo: "",

            summary:
                "Full-stack conversational AI application with Google Gemini integration, Zod request validation, MongoDB compound indexes, HTTP-only JWT authentication, Redis token blocklisting, IP/user rate limiting, token quotas, and rolling conversation summarization.",

            problem:
                "Production AI chat applications need secure session management, abuse protection, schema-validated APIs, and bounded context windows to control latency and token costs.",

            solution:
                "Built a full-stack React and Node.js chat platform integrating Gemini API with HTTP-only JWT cookies, bcrypt hashing, Redis blocklisting, rate limiting, token quotas, and rolling conversation summarization.",

            techStack: [
                "React.js",
                "JavaScript",
                "Node.js",
                "Express.js",
                "MongoDB",
                "Redis",
                "JWT",
                "Zod",
                "Gemini API",
            ],

            highlights: [
                "Google Gemini integration with REST APIs, Zod validation, and MongoDB compound indexes.",
                "JWT authentication with HTTP-only cookies and bcrypt password hashing.",
                "Redis-backed token blocklisting with IP- and user-level rate limiting.",
                "Redis-backed token quotas and rolling conversation summarization for context optimization.",
            ],

            architecture: [
                "React.js Client",
                "Express REST API & Zod Validation",
                "JWT & Redis Blocklist Auth",
                "Rate Limiter & Token Quotas",
                "Gemini API & Rolling Summarizer",
            ],

            learnings: [
                "LLM Context Management",
                "Token Quota Enforcement",
                "JWT & Redis Security",
                "Full-Stack API Design",
            ],

            gallery: [
                "/assets/projects/gpt/1.png",
                "/assets/projects/gpt/2.png",
            ],

            caseStudy: {
                whatItSolves:
                    "Delivers secure, rate-limited, and context-optimized conversational AI workflows.",

                whatIBuilt:
                    "Full-stack AI chat UI, HTTP-only JWT auth, Redis blocklisting and rate limiting, token quotas, rolling summarization, and Gemini API orchestration.",

                howIBuiltIt:
                    "React.js, JavaScript, Node.js, Express.js, MongoDB, Redis, JWT, Zod, and Gemini API.",
            },
        },

        {
            id: "hackcrux",

            featured: true,

            order: 3,

            title: "Real-Time Disaster Information Aggregator",

            shortTitle: "Disaster Aggregator",

            category: "AI / NLP",

            status: "Completed",

            year: "2025",

            image: "/assets/projects/resq-disaster.png",

            github: "https://github.com/Jyndr/HackCrux",

            live: "",

            demoVideo: "",

            summary:
                "Automated data ingestion pipeline that aggregates disaster-related information from multiple public REST APIs, applies BERT-based text classification, NLP preprocessing, duplicate detection, and trust-based filtering using Python and Pandas.",

            problem:
                "During disasters, information is scattered across multiple public APIs, duplicated, delayed, and often unreliable, making it difficult to extract trusted emergency updates.",

            solution:
                "Created an automated Python and Pandas pipeline that ingests public REST API feeds, runs NLP preprocessing and BERT classification, deduplicates reports, and applies trust-based filtering.",

            techStack: [
                "Python",
                "BERT",
                "NLP",
                "REST APIs",
                "Pandas",
            ],

            highlights: [
                "Automated data ingestion pipeline across multiple public REST APIs.",
                "BERT-based text classification and NLP preprocessing pipeline.",
                "Duplicate detection and trust-based filtering for disaster reports.",
                "Structured emergency reports and actionable insights with Python and Pandas.",
            ],

            architecture: [
                "Multi-API Ingestion Pipeline",
                "NLP Preprocessing Layer",
                "Duplicate & Trust Filtering",
                "BERT Classification Engine",
                "Pandas Insights Generator",
            ],

            learnings: [
                "Natural Language Processing",
                "BERT Classification",
                "Data Deduplication",
                "Automated Ingestion Pipelines",
            ],

            gallery: [
                "/assets/projects/hackcrux/1.png",
                "/assets/projects/hackcrux/2.png",
            ],

            caseStudy: {
                whatItSolves:
                    "Aggregates and verifies disaster intelligence from fragmented public REST APIs.",

                whatIBuilt:
                    "Automated API ingestion, NLP preprocessing, BERT classification, duplicate detection, trust filtering, and structured emergency reporting.",

                howIBuiltIt:
                    "Python, BERT, NLP, REST APIs, and Pandas.",
            },
        },
        {
            id: "portfolio",

            featured: true,

            order: 4,

            title: "Interactive Developer Portfolio",

            shortTitle: "Portfolio",

            category: "CREATIVE ENGINEERING",

            status: "Completed",

            year: "2026",

            image: "/assets/projects/portfolio-showcase.png",

            github: "https://github.com/Jyndr/Portfolio-",

            live: "https://jayendra-patel.vercel.app/",

            demoVideo: "",

            summary:
                "Editorial, scroll-driven developer portfolio featuring a 3D interactive Rubik's cube Hero-to-About transformation, a Heart Journey achievements reveal, stacked project cards, and a GSAP deck-to-spread skills showcase.",

            problem:
                "Standard static developer portfolios fail to convey engineering craft, interactive motion systems, and storytelling in a cohesive, high-performance web experience.",

            solution:
                "Engineered a 60-240fps delta-time 3D Rubik's cube motion system, GSAP ScrollTrigger timelines, and SVG path camera choreography on an editorial off-white canvas.",

            techStack: [
                "TypeScript",
                "React",
                "GSAP",
                "Tailwind CSS",
                "SVG",
            ],

            highlights: [
                "60-240fps delta-time 3D Rubik's cube with draggable interaction and cube-to-card FLIP transitions.",
                "Scroll-driven SVG Heart Journey achievements reveal with dynamic virtual camera framing.",
                "Asymmetric ScrollTrigger project card stacking and deck-to-spread skills showcase.",
                "Live GitHub & LeetCode activity integration with clean editorial typography.",
            ],

            architecture: [
                "Delta-Time Quaternion Motion System",
                "GSAP ScrollTrigger Choreography",
                "Virtual SVG Camera Controller",
                "Modular Section Architecture",
            ],

            learnings: [
                "3D Quaternion Interpolation",
                "Scroll-Driven Storytelling",
                "Zero-GC Animation Loops",
                "Responsive Motion Choreography",
            ],

            gallery: [
                "/assets/projects/portfolio-showcase.png",
            ],

            caseStudy: {
                whatItSolves:
                    "Presents engineering work, competitive programming milestones, and technical skills through cohesive scroll-driven motion.",

                whatIBuilt:
                    "Interactive 3D Rubik's cube choreography, Heart Journey achievements timeline, stacked project showcase, and live coding stats.",

                howIBuiltIt:
                    "TypeScript, React, GSAP ScrollTrigger, Tailwind CSS, and SVG.",
            },
        },
    ],

    // =========================================================
    // TECH STACK
    // =========================================================

    skills: {
        languages: [
            "C++",
            "JavaScript",
            "TypeScript",
            "Python",
        ],

        frontend: [
            "React.js",
            "TypeScript",
            "JavaScript",
            "HTML",
            "CSS",
            "Tailwind CSS",
        ],

        backend: [
            "Node.js",
            "Express.js",
            "REST APIs",
            "JWT Authentication",
            "WebSockets",
        ],

        databases: [
            "MongoDB",
            "Redis",
            "Apache Kafka",
            "SQL",
            "PostgreSQL",
        ],

        cloud: [
            "Docker",
            "AWS EC2",
            "Nginx",
            "Jenkins",
            "Linux",
        ],

        devops: [
            "CI/CD",
            "Git",
            "GitHub",
        ],

        systems: [
            "Event-Driven Architecture",
            "Quorum Writes",
            "Reed–Solomon Erasure Coding",
            "Adaptive HLS Streaming",
            "Rate Limiting & Caching",
        ],

        ai: [
            "Gemini API",
            "OpenRouter",
            "NLTK",
            "BERT",
            "Text Preprocessing",
            "NumPy",
            "Pandas",
            "Matplotlib",
        ],

        fundamentals: [
            "Data Structures and Algorithms",
            "OOP",
            "DBMS",
            "Operating Systems",
            "Computer Networks",
        ],
    },

    // =========================================================
    // EDUCATION
    // =========================================================

    education: {
        college: "Jabalpur Engineering College",

        degree: "B.Tech in Computer Science & Engineering",

        location: "Jabalpur, Madhya Pradesh",

        duration: "2024 - 2028",
    },

    // =========================================================
    // CONTACT
    // =========================================================

    contact: {
        email: "jayendra.patel.dev@gmail.com",

        phone: "+91-9201693213",

        location: "Jabalpur, Madhya Pradesh, India",

        availability:
            "Open to internships, freelance opportunities and backend/full-stack collaborations.",
    },

    // =========================================================
    // SEO
    // =========================================================

    seo: {
        title:
            "Jayendra Patel | Full Stack Engineer",

        description:
            "Backend-focused Full Stack Engineer passionate about scalable systems, distributed architectures, AI applications and competitive programming.",

        keywords: [
            "Full Stack Engineer",
            "Backend Developer",
            "Node.js",
            "Express",
            "React",
            "MongoDB",
            "Redis",
            "Kafka",
            "Docker",
            "Gemini API",
            "TypeScript",
            "Portfolio",
        ],

        author: "Jayendra Patel",

        ogImage: "/assets/profile/og.png",
    },

    // =========================================================
    // THEME
    // =========================================================

    theme: {
        accent: "#5B5CF6",

        borderRadius: "18px",

        font: "Inter",

        enableAnimations: true,

        enableNekoCursor: true,

        enableScrollProgress: true,

        enableSmoothScroll: true,

        darkMode: false,
    },

    // =========================================================
    // FEATURE FLAGS
    // =========================================================

    features: {
        github: true,

        leetcode: true,

        projects: true,

        achievements: true,

        contactForm: true,

        blog: false,

        testimonials: false,

        analytics: false,
    },

    // =========================================================
    // FOOTER
    // =========================================================

    footer: {
        text:
            "Created & Developed by Jayendra Patel",

        showSocials: true,

        showBackToTop: true,
    },
};