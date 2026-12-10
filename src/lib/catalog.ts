// Written by scripts/thumbs.mjs. Do not edit by hand: run the script instead.
export interface CatalogTemplate {
  id: string;
  name: string;
  kind: string;
  tag: string;
  w: number;
  h: number;
}

export const TEMPLATE_KINDS: string[] = ["Posters","Social","Slides","Print","Cards","Web","Science"];

export const CATALOG: CatalogTemplate[] = [
  {
    "id": "atelier-poster",
    "name": "Exhibition poster",
    "kind": "Posters",
    "tag": "Poster",
    "w": 1587,
    "h": 2245
  },
  {
    "id": "gig-poster",
    "name": "Gig poster",
    "kind": "Posters",
    "tag": "Poster",
    "w": 1587,
    "h": 2245
  },
  {
    "id": "open-studio",
    "name": "Open studio flyer",
    "kind": "Posters",
    "tag": "Document",
    "w": 1240,
    "h": 1754
  },
  {
    "id": "film-night",
    "name": "Film night",
    "kind": "Posters",
    "tag": "Poster",
    "w": 1587,
    "h": 2245
  },
  {
    "id": "insta-quote",
    "name": "Quote card",
    "kind": "Social",
    "tag": "Instagram post",
    "w": 1080,
    "h": 1080
  },
  {
    "id": "insta-sale",
    "name": "Bold sale",
    "kind": "Social",
    "tag": "Instagram post",
    "w": 1080,
    "h": 1080
  },
  {
    "id": "insta-tip",
    "name": "Numbered tip",
    "kind": "Social",
    "tag": "Instagram portrait",
    "w": 1080,
    "h": 1350
  },
  {
    "id": "story-launch",
    "name": "Product story",
    "kind": "Social",
    "tag": "Instagram story",
    "w": 1080,
    "h": 1920
  },
  {
    "id": "story-recipe",
    "name": "Recipe story",
    "kind": "Social",
    "tag": "Instagram story",
    "w": 1080,
    "h": 1920
  },
  {
    "id": "podcast-cover",
    "name": "Podcast cover",
    "kind": "Social",
    "tag": "Square cover",
    "w": 1400,
    "h": 1400
  },
  {
    "id": "yt-thumb",
    "name": "Video thumbnail",
    "kind": "Social",
    "tag": "YouTube thumbnail",
    "w": 1280,
    "h": 720
  },
  {
    "id": "profile-banner",
    "name": "Profile banner",
    "kind": "Social",
    "tag": "Banner",
    "w": 1640,
    "h": 924
  },
  {
    "id": "deck-title",
    "name": "Title slide",
    "kind": "Slides",
    "tag": "Presentation",
    "w": 1920,
    "h": 1080
  },
  {
    "id": "deck-stats",
    "name": "Three numbers",
    "kind": "Slides",
    "tag": "Presentation",
    "w": 1920,
    "h": 1080
  },
  {
    "id": "deck-agenda",
    "name": "Agenda",
    "kind": "Slides",
    "tag": "Presentation",
    "w": 1920,
    "h": 1080
  },
  {
    "id": "deck-chart",
    "name": "Chart slide",
    "kind": "Slides",
    "tag": "Presentation",
    "w": 1920,
    "h": 1080
  },
  {
    "id": "deck-quote",
    "name": "Customer quote",
    "kind": "Slides",
    "tag": "Presentation",
    "w": 1920,
    "h": 1080
  },
  {
    "id": "invitation",
    "name": "Wedding invitation",
    "kind": "Print",
    "tag": "Document",
    "w": 1240,
    "h": 1754
  },
  {
    "id": "certificate",
    "name": "Certificate",
    "kind": "Print",
    "tag": "Document",
    "w": 1754,
    "h": 1240
  },
  {
    "id": "cafe-menu",
    "name": "Café menu",
    "kind": "Print",
    "tag": "Document",
    "w": 1240,
    "h": 1754
  },
  {
    "id": "ticket",
    "name": "Event ticket",
    "kind": "Print",
    "tag": "Ticket",
    "w": 1800,
    "h": 700
  },
  {
    "id": "jar-label",
    "name": "Jar label",
    "kind": "Print",
    "tag": "Round label",
    "w": 1200,
    "h": 1200
  },
  {
    "id": "business-card",
    "name": "Business card",
    "kind": "Cards",
    "tag": "Business card",
    "w": 1050,
    "h": 600
  },
  {
    "id": "eid-card",
    "name": "Eid card",
    "kind": "Cards",
    "tag": "Greeting card",
    "w": 1080,
    "h": 1350
  },
  {
    "id": "thank-you",
    "name": "Thank-you card",
    "kind": "Cards",
    "tag": "Postcard",
    "w": 1500,
    "h": 1050
  },
  {
    "id": "monogram",
    "name": "Shop mark",
    "kind": "Cards",
    "tag": "Logo",
    "w": 1000,
    "h": 1000
  },
  {
    "id": "web-hero",
    "name": "Shop landing page",
    "kind": "Web",
    "tag": "Web page",
    "w": 1440,
    "h": 900
  },
  {
    "id": "web-pricing",
    "name": "Pricing section",
    "kind": "Web",
    "tag": "Web page",
    "w": 1440,
    "h": 900
  },
  {
    "id": "science-figure",
    "name": "Labelled figure",
    "kind": "Science",
    "tag": "Scientific figure",
    "w": 1600,
    "h": 1200
  },
  {
    "id": "science-method",
    "name": "Method steps",
    "kind": "Science",
    "tag": "Scientific figure",
    "w": 1600,
    "h": 1200
  }
];

export const COUNTS = {
  "templates": 30,
  "shapes": 94,
  "ornaments": 36,
  "generators": 23,
  "icons": 228,
  "fonts": 23,
  "gradients": 18,
  "moods": 12
};
