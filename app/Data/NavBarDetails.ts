export const navBarDetails = [
  {
    id: 1,
    usertype: ["admin", "doctor", "patient"],
    iconLink: "/Images/sidebar/Home.svg",
    title: "Home",
    navigationUrl: "/home",
    description: "Home",
    homePageIcon: "/Images/sidebar/Home.svg",
  },
  {
    id: 2,
    usertype: ["doctor", "patient"],
    iconLink: "/Images/sidebar/chat-lines.svg",
    title: "Chat",
    navigationUrl: "/chat",
    description: "Talk with an AI health assistant for support and guidance.",
    homePageIcon: "/Images/sidebar/settings.svg",
  },
  {
    id: 3,
    usertype: ["admin", "doctor", "patient"],
    iconLink: "/Images/sidebar/settings.svg",
    title: "Diagnostics",
    // navigationUrl: "/details",
    navigationUrl: "/diagnostics",
    description: `View AI-based symptom assessments and health condition predictions instantly.`,
    homePageIcon: "/Images/sidebar/settings.svg",
  },
  {
    id: 6,
    usertype: ["admin", "doctor", "patient"],
    iconLink: "/Images/sidebar/book.svg",
    title: "Analyzer",
    navigationUrl: "/analyzer",
    description:
      "Upload health data or lab reports for smart AI interpretation.",
    homePageIcon: "/Images/sidebar/settings.svg",
  },
  {
    id: 5,
    usertype: ["admin", "doctor", "patient"],
    iconLink: "/Images/sidebar/network-left.svg",
    title: "Records",
    navigationUrl: "/records",
    description: "Manage organizational records for new AI agents.",
    homePageIcon: "/Images/sidebar/settings.svg",
  },

  {
  id: 7,
  usertype: ["admin"],   // ✅ only admin can see
  iconLink: "/Images/sidebar/settings.svg",
  title: "Admin Settings",
  navigationUrl: "/admin/settings",
  description: "Change logo and other admin settings.",
  homePageIcon: "/Images/sidebar/settings.svg",
},
{
    id: 8,
    usertype: ["admin", "doctor", "patient"],
    iconLink: "/Images/sidebar/page.svg",
    title: "History",
    navigationUrl: "/history",
    description: "Chat History.",
    homePageIcon: "/Images/sidebar/settings.svg",
  },

  // {
  //   id: 12,
  //   usertype: ["user"],
  //   iconLink: "/Images/sidebar/chat-lines.svg",
  //   title: "Chat",
  //   navigationUrl: "/chat",
  //   description:
  //     "Ask questions, get assistance, and interact with our advanced AI assistant for real-time insights and help.",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
  // {
  //   id: 4,
  //   usertype: ["user"],
  //   iconLink: "/Images/sidebar/AASCDark_Icon.svg",
  //   title: "AI Agents",
  //   navigationUrl: "/Ai-Agents",
  //   description: `Access specialized life science analytics agents.`,
  //   homePageIcon: "/Images/sidebar/AASCDark_Icon.jpg",
  // },
  // {
  //   id: 16,
  //   usertype: ["admin"],
  //   iconLink: "/Images/sidebar/AASCDark_Icon.svg",
  //   title: "AI Agents",
  //   navigationUrl: "/Ai-Agents",
  //   description: `
  // “Manage organizational knowledge with
  // advanced graph exploration."`,
  //   homePageIcon: "/Images/sidebar/AASCDark_Icon.jpg",
  // },

  // {
  //   id: 7,
  //   usertype: ["admin"],
  //   iconLink: "/Images/sidebar/Union.svg",
  //   title: "Add An AI Agent",
  //   navigationUrl: "/Add-An-AI-Agent",
  //   description:
  //     "AI-powered agents transform industries by automating processes, enhancing decision-making, and optimizing efficiency. These intelligent systems enable businesses to scale faster and adapt to evolving market needs.",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
  // {
  //   id: 8,
  //   usertype: ["builder"],
  //   iconLink: "/Images/sidebar/code.svg",
  //   title: "Build",
  //   navigationUrl: "",
  //   description:
  //     "Rapidly prototype custom AI agents using our intuitive developer tools and with the help of developer agents",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  //   subOptions: [
  //     {
  //       id: 17,
  //       title: "Low Code",
  //       navigationUrl:
  //         "https://raptoru.ey.com/4cb43efa-742f-11ee-af2a-b6b5996b978c/app-container/workspace/apps/TAXASSIST",
  //       iconLink: "/Images/sidebar/code.svg",
  //       newWindow: true,
  //     },
  //     {
  //       id: 18,
  //       title: "Pro Code",
  //       navigationUrl: "/build",
  //       iconLink: "/Images/sidebar/code.svg",
  //       newWindow: false,
  //     },
  //   ],
  // },
  // {
  //   id: 9,
  //   usertype: ["builder"],
  //   iconLink: "/Images/sidebar/flask.svg",
  //   title: "Test",
  //   navigationUrl: "/Test",
  //   description:
  //     "Validate AI agents with comprehensive test cases and quality assurance tools with the help of testing agents",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
  // {
  //   id: 11,
  //   usertype: ["admin", "builder"],
  //   iconLink: "/Images/sidebar/rocket.svg",
  //   title: "Deployment",
  //   navigationUrl: "/Deployment",
  //   description:
  //     "Promote AI agents to higher environments with enterprise-grade security.",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
  // {
  //   id: 10,
  //   usertype: ["builder"],
  //   iconLink: "/Images/sidebar/book.svg",
  //   title: "Builder Resources",
  //   navigationUrl: "/Builder-Resources",
  //   description:
  //     "Deploy with description: “Promote AI agents to higher environments with enterprise-grade security.",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },

  // {
  //   id: 14,
  //   usertype: ["user"],
  //   iconLink: "/Images/sidebar/page.svg",
  //   title: "My Requests",
  //   navigationUrl: "/MyRequests",
  //   description: "Track your requests for new AI agents or customizations",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
  // {
  //   id: 15,
  //   usertype: ["user"],
  //   iconLink: "/Images/sidebar/Vector.svg",
  //   title: "Training Resources",
  //   navigationUrl: "/Training-Resources",
  //   description:
  //     "Access learning materials to improve your AI literacy with content on AI fundamentals, generative AI, and agentic AI technologies.",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
  // {
  //   id: 13,
  //   usertype: ["user"],
  //   iconLink: "/Images/sidebar/network-left.svg",
  //   title: "Request An AI Agent",
  //   navigationUrl: "/Request-An-Agent",
  //   description:
  //     "My Requests with description: “Track your requests for new AI agents or customizations",
  //   homePageIcon: "/Images/sidebar/settings.svg",
  // },
];
