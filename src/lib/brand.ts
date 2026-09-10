export const brand = {
  name: "Sunny Footwear",
  wordmark: "SUNNY FOOTWEAR",
  tagline: "Step into comfort & style.",
  description:
    "Discover quality footwear for every step — designed, manufactured and finished in India.",
  phoneDisplay: "+91 98164 22782",
  phoneHref: "tel:+919816422782",
  email: "rmindustries786@gmail.com",
  address: "RM Industries, VPO Surajpur, Tehsil Indora, District Kangra, Himachal Pradesh",
  social: {
    facebook: "https://www.facebook.com/SunnyfootwearIN/",
    instagram: "https://www.instagram.com/sunnyfootwear.official/",
  },
  website: "sunnyfootwear.in",
} as const;

export const about = {
  headline: "Made in the mountains of Himachal.",
  intro:
    "Sunny Footwear is a footwear manufacturer headquartered in the foothills of Himachal Pradesh. Two manufacturing units produce footwear for men, women and children — quality and comfort in every pair.",
  points: [
    {
      title: "Eco-friendly by design",
      body: "Sunny's manufacturing process is built around eco-friendly and organic practices — a responsible approach that starts in the factory.",
    },
    {
      title: "Comfort with a purpose",
      body: "The rubber used across the range is infused with acupressure techniques, designed to bring everyday health benefits to the wearer.",
    },
    {
      title: "Tested for every step",
      body: "Every batch passes rigorous quality checks — batch testing, random testing and tactical-wear testing — so what ships has earned its place.",
    },
    {
      title: "Honest by nature",
      body: "The company runs on honesty and integrity, with a dedicated R&D team keeping Sunny ahead of the curve.",
    },
  ],
  mission:
    "Our mission is to make footwear that looks good and feels even better — eco-friendly, organic and crafted around the happiness of well-tended feet.",
} as const;

export const copy = {
  hero: {
    eyebrow: "Sunny Footwear — the new nu collection",
    title: "For every move.",
    sub: "Step into comfort & style. Premium footwear designed, manufactured and finished in India.",
    cta: "Shop the collection",
    ctaAlt: "Tell our story",
  },
  marquee: [
    "Step into comfort & style.",
    "Made in India",
    "Eco-friendly & organic",
    "Nu collection",
    "Men · Women · Kids",
    "50,000+ pairs every day",
    "R&D led",
  ],
  manifesto: {
    eyebrow: "The sunny promise",
    lines: ["Happy feet.", "Happy days."],
    body: "Eco-friendly and organic manufacturing. Rubber infused with acupressure. And a three-stage testing regime — batch, random and tactical-wear — behind every pair that leaves the floor.",
    claims: [
      { n: "01", title: "Eco-friendly & organic", body: "Manufacturing built around organic, responsible practices." },
      { n: "02", title: "Acupressure rubber", body: "Comfort tech worked into every sole for everyday wellness." },
      { n: "03", title: "Tested three ways", body: "Batch, random and tactical-wear tests clear every run." },
      { n: "04", title: "R&D led", body: "A dedicated team keeps Sunny ahead of the curve." },
    ],
  },
  gallery: {
    eyebrow: "Sliders, flip-flops & more",
    title: "Built to move.",
    sub: "Pick a slide. Take it everywhere.",
  },
  categories: {
    eyebrow: "Shop by feet",
    title: "Men, women, kids.",
  },
  campaign: {
    eyebrow: "New — the nu series",
    title: ["The nu", "generation."],
    body: "NU-01 for men. NUL-02 for women. NUK-05 for kids. Three silhouettes, one speed.",
    cta: "Shop the nu series",
    href: "/shop?group=shoes",
  },
  editorial: {
    eyebrow: "Fresh pairs",
    title: "New this week.",
    sub: "The latest silhouettes to land in the Sunny range.",
  },
  story: {
    eyebrow: "The maker",
    title: "Made in the mountains.",
    body: "Sunny Footwear is a footwear manufacturer headquartered in the foothills of Himachal Pradesh. Two manufacturing units craft footwear for men, women and children — quality and comfort in every pair.",
  },
  social: {
    eyebrow: "@sunnyfootwear.official",
    title: "Follow the journey.",
  },
} as const;

export const nav = {
  genders: [
    {
      name: "Men",
      href: "/shop?gender=men",
      types: [
        { name: "Flip-flops", href: "/shop?gender=men&type=flip-flops" },
        { name: "Shoes", href: "/shop?gender=men&type=shoes" },
        { name: "Sliders", href: "/shop?gender=men&type=sliders" },
      ],
    },
    {
      name: "Women",
      href: "/shop?gender=women",
      types: [
        { name: "Flip-flops", href: "/shop?gender=women&type=flip-flops" },
        { name: "Shoes", href: "/shop?gender=women&type=shoes" },
        { name: "Sliders", href: "/shop?gender=women&type=sliders" },
      ],
    },
    {
      name: "Kids",
      href: "/shop?gender=kids",
      types: [
        { name: "Boys School Shoes", href: "/shop?gender=kids&type=boys-school-shoes" },
        { name: "Girls School Shoes", href: "/shop?gender=kids&type=girls-school-shoes" },
        { name: "Crocs", href: "/shop?gender=kids&type=crocs" },
        { name: "Flip-flops", href: "/shop?gender=kids&type=flip-flops" },
        { name: "Shoes", href: "/shop?gender=kids&type=shoes" },
        { name: "Sliders", href: "/shop?gender=kids&type=sliders" },
      ],
    },
  ],
} as const;