export type CraftCategory =
  | 'Engineering'
  | 'Art'
  | 'Craft'
  | 'Collectibles'
  | 'Cosplay Props';

export type ProductKind = 'physical' | 'digital';
export type FulfilmentType = 'ready' | 'made_to_order';

export interface MakerResume {
  summary: string;
  experience: {
    role: string;
    org: string;
    period: string;
    highlights: string[];
  }[];
  skills: string[];
  tools: string[];
}

export interface CosplayShowcaseItem {
  title: string;
  role: string;
  image: string;
  notes: string;
}

export interface MakerWinItem {
  title: string;
  event: string;
  year: string;
  detail: string;
}

export interface MakerProfile {
  id: string;
  slug: string;
  name: string;
  title: string;
  craftFocus: CraftCategory;
  location: string;
  story: string;
  portrait: string;
  isOwner?: boolean;
  externalProfileUrl?: string;
  companyInstagramUrl?: string;
  resume?: MakerResume;
  cosplayShowcase?: CosplayShowcaseItem[];
  wins?: MakerWinItem[];
}

export interface CraftProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: CraftCategory;
  makerSlug: string;
  kind: ProductKind;
  fulfilment: FulfilmentType;
  editionLabel: string;
  shortDescription: string;
  story: string;
  pricePaise: number;
  compareAtPaise?: number;
  dimensionsMm: string;
  weightGrams: number;
  materialDefault: string;
  finishes: string[];
  images: string[];
  videoUrl?: string;
  featured?: boolean;
  leadTimeDays: string;
}

export interface CollectorReview {
  id: string;
  collector: string;
  city: string;
  item: string;
  quote: string;
  image: string;
}

export function formatPaise(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export const CRAFT_CATEGORIES: { name: CraftCategory; blurb: string }[] = [
  { name: 'Engineering', blurb: 'Load-bearing brackets, scale airframes, and mechanical bench rigs.' },
  { name: 'Art', blurb: 'Hand-tinted busts, sculptural studies, and patinated display pieces.' },
  { name: 'Craft', blurb: 'Small-batch hand-finished curios, weathered relics, and DIY kits.' },
  { name: 'Collectibles', blurb: 'Numbered shelf editions, cinema vessels, and character figures.' },
  { name: 'Cosplay Props', blurb: 'Wearable helms, armory kits, and convention-tough prop builds.' },
];

export const MAKERS: MakerProfile[] = [
  {
    id: 'maker-owner',
    slug: 'compound-awesome-forge',
    name: 'Compound Awesome Forge',
    title: 'Founder & Craftsman at CACo.',
    craftFocus: 'Cosplay Props',
    location: 'Mumbai, IN',
    story:
      'Founder & Craftsman at CACo., bridging mechanical CAD precision with old-world hand weathering. Every helm, clamp, and scale hull is sanded, oil-washed, and sealed on the main workbench.',
    portrait: '/images/founder-portrait.jpg',
    isOwner: true,
    externalProfileUrl: 'https://www.instagram.com/neerav_skywalker_?bqrl=MTA1aTRxNGtocm16NQ==',
    companyInstagramUrl: 'https://www.instagram.com/compound_awesome_co?evlk=MTY3Z2hwMDVqY3A5cA==',
    resume: {
      summary:
        'Founder & Lead Craftsman at Compound Awesome Co. (CACo.), specializing in wearable superhero cosplay props, structural 3D printing, multi-stage iron-oxide weathering, and bespoke mechanical commissions.',
      experience: [
        {
          role: 'Founder & Craftsman at CACo.',
          org: 'Compound Awesome Co.',
          period: 'Present · Mumbai, India',
          highlights: [
            'Built end-to-end custom prop & engineering fabrication pipeline from CAD/STL slicing to sealed dispatch.',
            'Crafted 25+ studio-finished collectibles, wearable helmets, armory kits, and custom collector commissions.',
            'Engineered load-bearing PETG, carbon-composite, and 8K resin builds with brass heat-set inserts.',
          ],
        },
        {
          role: 'Lead Cosplay Prop & Weathering Specialist',
          org: 'CACo. Main Workbench',
          period: 'Ongoing',
          highlights: [
            'Developed signature multi-layer iron-oxide, graphite dry-brush, and burnt-umber oil-wash patina techniques.',
            'Fulfilled convention-ready wearable props and custom-sized commissions shipped across India.',
          ],
        },
      ],
      skills: [
        'Structural 3D Printing (PETG / Carbon / 8K Resin)',
        'CAD & Mesh Prep (STL / STEP / 3MF)',
        'Iron-Oxide & Oil-Wash Weathering',
        'Automotive Filler-Priming & Wet Sanding',
        'Brass Heat-Set Insert Joinery',
        'Wearable Cosplay Armor & Sizing',
      ],
      tools: ['FDM & 8K Resin Printers', 'Calipers & CAD', 'Airbrush & Oil Washes', 'UV Matte Sealants'],
    },
    cosplayShowcase: [
      {
        title: 'Superman — Comic Con Floor Build',
        role: 'Founder Cosplay · Full Suit & Crest',
        image: '/images/founder-portrait.jpg',
        notes: 'Custom sculpted emblem, textured paneling, and tailored cape built for convention wear.',
      },
      {
        title: 'Guy Gardner / Green Lantern — Navi Mumbai Comic Con',
        role: 'Founder Cosplay · Custom Ring & Power Bat',
        image: '/images/founder-green-lantern.jpg',
        notes: '3D-printed translucent emerald power bat, sculpted chest crest, and weathered armor plates.',
      },
      {
        title: 'Anakin Skywalker — Comic Con India',
        role: 'Founder Cosplay · Lightsaber & Gauntlets',
        image: '/images/founder-anakin.jpg',
        notes: 'Custom machined-look hilt, sculpted leather-finish gauntlets, and screen-accurate silhouette.',
      },
      {
        title: 'Armored Dark Knight — Studio Smoke Shoot',
        role: 'Founder Cosplay · Cowl & Chestplate',
        image: '/images/founder-batman.jpg',
        notes: 'Hand-sanded cowl and articulated chest armor finished in matte tactical gunmetal.',
      },
      {
        title: 'Kryptonite Variant — Studio Character Shoot',
        role: 'Founder Cosplay · Lighting & Crest Detail',
        image: '/images/founder-superman-kryptonite.jpg',
        notes: 'Detailed chest emblem and reinforced seam lines tested under dramatic studio lighting.',
      },
      {
        title: 'Anakin Studio Action Pose',
        role: 'Founder Cosplay · Lightsaber & Bracers',
        image: '/images/founder-anakin-studio.jpg',
        notes: 'Custom buckle bracers and illuminated saber build.',
      },
      {
        title: 'Dark Knight — Gotham Fog Shoot',
        role: 'Founder Cosplay · Cowl & Cape Silhouette',
        image: '/images/founder-batman-fog.jpg',
        notes: 'Full-body armored silhouette shot in atmospheric convention fog.',
      },
      {
        title: 'Superman — Convention Runway Walk',
        role: 'Founder Cosplay · Stage Showcase',
        image: '/images/founder-superman-runway.jpg',
        notes: 'Tailored red-and-blue suit and sculpted crest tested live on the Comic Con runway.',
      },
      {
        title: 'Dark Knight — Silhouette Lens Flare',
        role: 'Founder Cosplay · Cowl Profile',
        image: '/images/founder-batman-flare.jpg',
        notes: 'Clean cowl ear geometry and armored shoulder silhouette under backlight.',
      },
      {
        title: 'Man of Steel — Studio Side Profile',
        role: 'Founder Cosplay · Relief Crest Detail',
        image: '/images/founder-superman-profile.jpg',
        notes: 'Close-up of raised chest crest relief and multi-panel seam tailoring.',
      },
      {
        title: 'Anakin Skywalker — Force Reach',
        role: 'Founder Cosplay · Saber & Bracers',
        image: '/images/founder-anakin-force.jpg',
        notes: 'Red-black studio frame showcasing articulated glove & bracer detailing.',
      },
      {
        title: 'Kryptonite Variant — Stage Roar',
        role: 'Founder Cosplay · Expressive Character Shoot',
        image: '/images/founder-superman-roar.jpg',
        notes: 'Green studio lighting highlighting fabric texture and sculpted belt buckle.',
      },
      {
        title: 'Custom Masked Cosplayer Build (Client)',
        role: 'Cosplay Client Showcase',
        image: '/images/caleb-cosplay.jpg',
        notes: 'Prop crafted by Compound Awesome Co. for a cosplay client — worn on the convention floor with durable camera-ready weathering.',
      },
      {
        title: 'Lady Dimitrescu — Convention Floor Build (Client)',
        role: 'Cosplay Client Showcase · Necklace & Holder Prop',
        image: '/images/uploads/page_07.jpg',
        notes: 'Bespoke gothic cross pearl necklace and long cigarette holder wand crafted for convention cosplay wear.',
      },
    ],
    wins: [
      {
        title: 'Founder & Lead Craftsman — CACo.',
        event: 'Compound Awesome Co.',
        year: 'Flagship',
        detail: 'Built and launched a full-stack e-commerce & custom commission platform for hand-weathered props across India.',
      },
      {
        title: 'Convention-Tested Cosplay Craftsmanship',
        event: 'Cosplay Showcase & Collector Commissions',
        year: 'Verified',
        detail: 'Delivered wearable hero props and collector pieces praised by cosplayers in Mumbai, Pune, and Bengaluru.',
      },
      {
        title: 'Zero Layer-Line Atelier Standard',
        event: 'CACo. Quality Benchmark',
        year: 'Standard',
        detail: 'Every physical piece passes progressive wet-sanding, filler-priming, brass hardware, and UV matte sealing.',
      },
    ],
  },
  {
    id: 'maker-atelier',
    slug: 'kiran-patina-atelier',
    name: 'Kiran V. Atelier',
    title: 'Resident Sculptor & Bronze-Patina Finisher',
    craftFocus: 'Art',
    location: 'Pune, IN',
    story:
      'Specialises in fine-layer resin busts, dry-brushed pewter washes, and painterly acrylic glazing for shelf collectors.',
    portrait: '/images/superman-bust.jpg',
  },
  {
    id: 'maker-rig',
    slug: 'mehta-benchworks',
    name: 'Mehta Benchworks',
    title: 'Mechanical Maker & Digital Pattern Drafter',
    craftFocus: 'Engineering',
    location: 'Bengaluru, IN',
    story:
      'Designs functional workshop clamps, heat-set insert hardware, and printable STL/STEP patterns for fellow makers.',
    portrait: '/images/desk-mount-loaded.jpg',
  },
];

export const CRAFT_PRODUCTS: CraftProduct[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    sku: 'CAC-PROP-MK1',
    slug: 'iron-man-mk1-helm',
    name: 'Mk. I Hammered Cave-Forge Helm',
    category: 'Collectibles',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Batch #04 · Made to Order',
    shortDescription: 'Weathered iron-oxide finish with hand-riveted seam detailing and battle-scarred patina.',
    story:
      'Built in the spirit of raw workshop metallurgy. Each shell is printed in high-temp PETG, hand-sanded across three grits, dusted with iron-oxide washes, and sealed in matte lacquer.',
    pricePaise: 649900,
    compareAtPaise: 749900,
    dimensionsMm: '295 × 240 × 265 mm',
    weightGrams: 920,
    materialDefault: 'High-Impact PETG + Iron-Oxide Patina',
    finishes: ['Weathered Rust', 'Raw Gunmetal', 'Primed Kit (DIY Paint)'],
    images: ['/images/iron-man-mk1.jpg'],
    featured: true,
    leadTimeDays: '7–10 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    sku: 'CAC-PROP-BAT4',
    slug: 'tactical-batarang-armory-kit',
    name: 'Gunmetal Batarang Armory Set',
    category: 'Cosplay Props',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'ready',
    editionLabel: 'In Stock · Small Batch',
    shortDescription: 'Weighted chamfered-edge display & cosplay kit with brushed steel dry-brushing.',
    story:
      'Designed for tactile heft in the hand. Every bevel is hand-filed and dry-brushed with graphite and tarnished steel pigments over a carbon-reinforced core.',
    pricePaise: 189900,
    compareAtPaise: 229900,
    dimensionsMm: '210 × 92 × 12 mm',
    weightGrams: 185,
    materialDefault: 'Carbon-Filled PLA + Graphite Rub',
    finishes: ['Brushed Gunmetal', 'Battle-Worn Rust', 'Matte Soot'],
    images: [
      '/images/batarang-kit.jpg',
      '/images/batarang-gunmetal.jpg',
      '/images/batarang-angle.jpg',
      '/images/batarang-hand.jpg',
      '/images/uploads/page_10.jpg',
      '/images/uploads/page_08.jpg',
    ],
    featured: true,
    leadTimeDays: '3–5 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    sku: 'CAC-PROP-DOOM',
    slug: 'latverian-sovereign-faceplate',
    name: 'Sovereign Iron Faceplate',
    category: 'Cosplay Props',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Edition of 25',
    shortDescription: 'Cast-iron look wearable faceplate with oxidized rivets and aged pewter sheen.',
    story:
      'Sculpted with deep brow geometry and hand-burnished metallic wax over dark primer, giving the unmistakable weight of forged steel.',
    pricePaise: 329900,
    dimensionsMm: '235 × 175 × 115 mm',
    weightGrams: 410,
    materialDefault: 'Tough PLA+ + Pewter Wax',
    finishes: ['Aged Pewter', 'Oxidized Rust', 'Unfinished Raw Print'],
    images: ['/images/dr-doom-faceplate.jpg'],
    featured: true,
    leadTimeDays: '5–7 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    sku: 'CAC-CRAFT-GLB',
    slug: 'emerald-power-lantern-and-ring',
    name: 'Oan Power Battery & Ring Relic',
    category: 'Craft',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Numbered Relic',
    shortDescription: 'Artifact-grade lantern & ring set with translucent emerald resin core.',
    story:
      'Combines FDM structural housing with cast-resin jewel work. Built for shelf display or convention carry with an internal warm-emerald diffuser.',
    pricePaise: 419900,
    dimensionsMm: '280 × 190 × 190 mm',
    weightGrams: 780,
    materialDefault: 'PETG + Cast Emerald Resin',
    finishes: ['Patinated Emerald', 'Weathered Relic', 'Ring Only'],
    images: [
      '/images/gl-power-battery.jpg',
      '/images/gl-ring-hero.jpg',
      '/images/gl-ring-front.jpg',
      '/images/gl-ring-side.jpg',
      '/images/uploads/page_03.jpg',
      '/images/uploads/page_04.jpg',
      '/images/uploads/page_06.jpg',
      '/images/uploads/page_09.jpg',
    ],
    featured: true,
    leadTimeDays: '6–8 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    sku: 'CAC-ART-SUP',
    slug: 'man-of-steel-atelier-bust',
    name: 'Metropolis Heritage Bust',
    category: 'Art',
    makerSlug: 'kiran-patina-atelier',
    kind: 'physical',
    fulfilment: 'ready',
    editionLabel: 'Edition 08 / 15',
    shortDescription: 'High-detail resin & filament hybrid bust with bronze-patina plinth.',
    story:
      'Finished like a gallery bronze rather than a plastic toy. Subtle dry-brushed highlights bring out every fabric fold and chiseled contour.',
    pricePaise: 279900,
    dimensionsMm: '220 × 145 × 130 mm',
    weightGrams: 540,
    materialDefault: '8K Resin + Bronze Patina Plinth',
    finishes: ['Antique Bronze', 'Full Hand-Painted', 'Stoneware Ivory'],
    images: ['/images/superman-bust.jpg'],
    featured: true,
    leadTimeDays: '5–7 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    sku: 'CAC-ENG-FALCON',
    slug: 'corellian-freighter-scale-model',
    name: 'Corellian Freighter Weathering Study',
    category: 'Collectibles',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'One-of-a-Kind Wash',
    shortDescription: 'Multi-part panel-lined scale craft with oil-wash grime and exhaust scorching.',
    story:
      'Every greeble and hull plate is washed with burnt umber and soot pigments to capture decades of asteroid-field wear.',
    pricePaise: 359900,
    dimensionsMm: '310 × 230 × 85 mm',
    weightGrams: 610,
    materialDefault: 'High-Detail Resin / PLA+ Hybrid',
    finishes: ['Oil-Wash Weathered', 'Primer Grey Kit'],
    images: ['/images/millennium-falcon.jpg'],
    leadTimeDays: '7–9 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    sku: 'CAC-ENG-F22',
    slug: 'raptor-airframe-desk-study',
    name: 'Raptor Airframe Engineering Study',
    category: 'Engineering',
    makerSlug: 'mehta-benchworks',
    kind: 'physical',
    fulfilment: 'ready',
    editionLabel: 'Ready to Ship',
    shortDescription: 'Clean aerodynamic desk sculpture for aviation engineers and collectors.',
    story:
      'Precision-sliced at 0.12mm layer height and wet-sanded for crisp control-surface edges.',
    pricePaise: 219900,
    dimensionsMm: '270 × 195 × 70 mm',
    weightGrams: 320,
    materialDefault: 'Matte Slate PETG',
    finishes: ['Matte Charcoal', 'Brushed Titanium'],
    images: ['/images/f22-raptor.jpg'],
    leadTimeDays: '4–6 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    sku: 'CAC-ENG-CLAMP',
    slug: 'heavy-duty-desk-clamp-rig',
    name: 'Workshop Desk Clamp & Tool Mount',
    category: 'Engineering',
    makerSlug: 'mehta-benchworks',
    kind: 'physical',
    fulfilment: 'ready',
    editionLabel: 'In Stock',
    shortDescription: 'Load-bearing mechanical clamp engineered with thick-wall gyroid infill.',
    story:
      'Born on our own maker benches—built to hold lamps, mics, or soldering arms without flexing.',
    pricePaise: 129900,
    dimensionsMm: '140 × 85 × 65 mm',
    weightGrams: 260,
    materialDefault: 'Reinforced PETG + Brass Inserts',
    finishes: ['Cast-Iron Black', 'Oxide Red'],
    images: ['/images/desk-mount-loaded.jpg', '/images/desk-mount-clamp.jpg'],
    leadTimeDays: '2–3 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    sku: 'CAC-DIG-CLAMPSTL',
    slug: 'desk-clamp-cad-and-stl-pattern',
    name: 'Workshop Clamp — Digital STL & STEP Pattern',
    category: 'Engineering',
    makerSlug: 'mehta-benchworks',
    kind: 'digital',
    fulfilment: 'ready',
    editionLabel: 'Instant Digital Download',
    shortDescription: 'Print-ready STL, 3MF & editable STEP files with heat-set insert bill of materials.',
    story:
      'Download the exact mechanical files we use on our own benches. Includes tolerance notes for M4/M5 brass inserts and recommended infill zones.',
    pricePaise: 49900,
    dimensionsMm: '140 × 85 × 65 mm (Printable)',
    weightGrams: 0,
    materialDefault: 'Digital (.STL / .3MF / .STEP + PDF Guide)',
    finishes: ['Personal Workshop License'],
    images: ['/images/desk-mount-clamp.jpg', '/images/desk-mount-loaded.jpg'],
    leadTimeDays: 'Instant Link',
  },
  {
    id: '11111111-1111-4111-8111-111111111110',
    sku: 'CAC-COL-SPIDEY',
    slug: 'arachnid-cinema-vessel-and-magnet',
    name: 'Web-Slinger Cinema Vessel & Wall Magnet',
    category: 'Collectibles',
    makerSlug: 'kiran-patina-atelier',
    kind: 'physical',
    fulfilment: 'ready',
    editionLabel: 'Small Batch',
    shortDescription: 'Hand-painted collectible vessel & neodymium wall magnet duo.',
    story:
      'Sculpted with crisp comic-inked webbing lines and hand-tinted crimson acrylics.',
    pricePaise: 249900,
    dimensionsMm: '210 × 180 × 180 mm',
    weightGrams: 490,
    materialDefault: 'PLA+ + Hand-Sealed Acrylics',
    finishes: ['Classic Crimson', 'Weathered Suit'],
    images: [
      '/images/spiderman-popcorn-bucket.jpg',
      '/images/spiderman-popcorn-cinema.jpg',
      '/images/spiderman-magnet.jpg',
      '/images/uploads/page_02.jpg',
    ],
    leadTimeDays: '5–7 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111111',
    sku: 'CAC-ART-RUMI',
    slug: 'rumi-artisan-collectible',
    name: 'Rumi Artisan Figure',
    category: 'Art',
    makerSlug: 'kiran-patina-atelier',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Made to Order',
    shortDescription: 'Fine-layer resin miniature with warm hand-brushed shading.',
    story:
      'Crafted for shelf curators who appreciate quiet character expression and painterly brushwork.',
    pricePaise: 199900,
    dimensionsMm: '175 × 95 × 95 mm',
    weightGrams: 240,
    materialDefault: 'UV Fine-Detail Resin',
    finishes: ['Hand-Painted', 'Warm Terracotta Wash'],
    images: ['/images/rumi-collectible.jpg'],
    leadTimeDays: '5–7 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111112',
    sku: 'CAC-PROP-WEBS',
    slug: 'tactical-web-shooter-gauntlet-pair',
    name: 'Mechanical Web-Shooter Wrist Gauntlets (Pair)',
    category: 'Cosplay Props',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Wearable Pair · Custom Strap',
    shortDescription: 'Brushed silver articulated wrist gauntlets with crimson tension-rod detailing and adjustable velcro straps.',
    story:
      'Engineered for convention wear and wrist articulation. Each pair features multi-part silver-metallic housings, crimson accent rods, and heavy-duty woven nylon wrist straps.',
    pricePaise: 289900,
    compareAtPaise: 349900,
    dimensionsMm: '135 × 95 × 38 mm (per unit)',
    weightGrams: 240,
    materialDefault: 'Tough PLA+ Metallic Silver + Nylon Strap',
    finishes: ['Brushed Silver & Crimson', 'Weathered Gunmetal', 'Primed Kit (DIY Paint)'],
    images: ['/images/web-shooter-gauntlet.jpg', '/images/web-shooter-strap.jpg'],
    videoUrl: '/videos/web-shooter-reel.mp4',
    featured: true,
    leadTimeDays: '5–7 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111113',
    sku: 'CAC-PROP-DIMITRESCU',
    slug: 'lady-dimitrescu-necklace-and-holder-prop',
    name: 'Gothic Cross Pearl Necklace & Holder Prop Set',
    category: 'Cosplay Props',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Cosplay Prop Set',
    shortDescription: '3D-sculpted antique gold cross pendant on double pearl strand with matching silver-tipped holder wand.',
    story:
      'Built for convention-floor accuracy and comfort. Includes the ornate filigree cross pendant mounted on a double-strand pearl necklace alongside a lightweight silver-tipped holder wand.',
    pricePaise: 179900,
    dimensionsMm: 'Pendant 75 × 55 mm · Wand 290 mm',
    weightGrams: 165,
    materialDefault: 'Resin + Metallic Gold & Silver Finish',
    finishes: ['Antique Gold & Pearl', 'Weathered Brass'],
    images: ['/images/uploads/page_01.jpg', '/images/uploads/page_07.jpg'],
    featured: false,
    leadTimeDays: '4–6 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111114',
    sku: 'CAC-PROP-MILES',
    slug: 'miles-morales-textured-faceshell-lenses',
    name: 'Textured Spider-Suit Faceshell & Magnetic Lenses',
    category: 'Cosplay Props',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Custom Sized',
    shortDescription: 'Honeycomb-textured matte black faceshell with crimson-rimmed perforated white magnetic lenses.',
    story:
      'Engineered for breathable convention wear and sharp mask silhouette. Perforated eye lenses attach cleanly with recessed neodymium magnets for easy swap and cleaning.',
    pricePaise: 349900,
    dimensionsMm: 'Custom Head Circumference',
    weightGrams: 340,
    materialDefault: 'PETG Shell + Magnetic Acrylic Lenses',
    finishes: ['Matte Black & Crimson', 'Raw Primed Kit'],
    images: ['/images/uploads/page_05.jpg'],
    featured: false,
    leadTimeDays: '6–8 days',
  },
  {
    id: '11111111-1111-4111-8111-111111111115',
    sku: 'CAC-PROP-CARBINE',
    slug: 'tactical-carbine-prop-silver-edition',
    name: 'Tactical Carbine Cosplay Prop (Raw / Silver)',
    category: 'Cosplay Props',
    makerSlug: 'compound-awesome-forge',
    kind: 'physical',
    fulfilment: 'made_to_order',
    editionLabel: 'Convention Prop · Non-Functional',
    shortDescription: 'Full-scale lightweight cosplay prop rifle with rail system, detachable mag look, and reinforced stock.',
    story:
      'Strictly a non-functional lightweight cosplay prop printed in high-strength filament. Available in raw translucent silver for custom weathering or finished matte tactical black.',
    pricePaise: 449900,
    dimensionsMm: '780 × 240 × 65 mm',
    weightGrams: 1150,
    materialDefault: 'Reinforced PETG / Silver PLA+',
    finishes: ['Raw Silver Print', 'Tactical Matte Black', 'Weathered Gunmetal'],
    images: ['/images/uploads/page_11.jpg'],
    featured: false,
    leadTimeDays: '7–10 days',
  },
];

export const COLLECTOR_REVIEWS: CollectorReview[] = [
  {
    id: 'rev-1',
    collector: 'Pratham K.',
    city: 'Mumbai',
    item: 'Custom Prop & Display Piece',
    quote:
      'Doesn’t feel like a generic 3D print at all—the weight, sanding, and weathered finish look like a prop straight off a film set.',
    image: '/images/review-pratham.jpg',
  },
  {
    id: 'rev-2',
    collector: 'Rohit S.',
    city: 'Bengaluru',
    item: 'Collector Commission',
    quote:
      'Sent a rough reference and they walked me through scale, infill, and patina options. Arrived packed like a museum piece.',
    image: '/images/review-rohit.jpg',
  },
  {
    id: 'rev-3',
    collector: 'Wade M.',
    city: 'Pune',
    item: 'Cosplay Armory Build',
    quote:
      'Zero visible layer lines, solid brass-like dry brushing, and survived an entire two-day convention without a scratch.',
    image: '/images/review-wade.jpg',
  },
  {
    id: 'rev-4',
    collector: 'Ananya R.',
    city: 'Mumbai',
    item: 'Gothic Cross Necklace & Holder Set',
    quote:
      'Wore the entire set on the Comic Con floor—super lightweight, crisp gold filigree detail, and photographed like an official prop.',
    image: '/images/uploads/page_07.jpg',
  },
  {
    id: 'rev-5',
    collector: 'Karan V.',
    city: 'Thane',
    item: 'Web-Slinger Cinema Vessel & Topper',
    quote:
      'Took the Spider-Man bucket and hand topper straight to the theatre—everyone asked where I got it from.',
    image: '/images/uploads/page_02.jpg',
  },
];
