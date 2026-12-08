export interface StreamingLink {
  id: string;
  label: string;
  url: string;
  indented: boolean;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  alt: string;
  label: string;
  labelAlign: 'left' | 'right';
  row: 1 | 2 | 3;
  objectPosition?: string;
}

export const HERO_RELEASE = {
  artistFirst: 'Roberto',
  artistLast: 'Vaquero',
  title: 'OUT OF THE BLUE',
  status: 'is out',
  availableHeading: 'AVAILABLE ON',
  heroImage: '/images/hero-out-of-the-blue.jpg',
  heroAlt: 'Roberto Vaquero looking at his phone in midnight-blue light',
  audioSrc: '/audio/out-of-the-blue.mp3',
} as const;

export interface StatementToken {
  text: string;
  highlighted?: boolean;
}

export const EDITORIAL_STATEMENT: {
  readonly leftLines: readonly (readonly StatementToken[])[];
  readonly rightLines: readonly (readonly StatementToken[])[];
} = {
  leftLines: [
    [
      { text: 'bring ' },
      { text: 'honest', highlighted: true },
    ],
    [{ text: 'stories' }],
  ],
  rightLines: [
    [{ text: 'and real' }],
    [
      { text: 'emotion', highlighted: true },
      { text: ' into' },
    ],
    [{ text: 'the world' }],
  ],
};

export const STREAMING_LINKS: readonly StreamingLink[] = [
  {
    id: 'spotify',
    label: 'Spotify',
    url: 'https://open.spotify.com',
    indented: false,
  },
  {
    id: 'itunes',
    label: 'iTunes',
    url: 'https://music.apple.com/itunes',
    indented: true,
  },
  {
    id: 'amazon',
    label: 'Amazon',
    url: 'https://music.amazon.com',
    indented: false,
  },
  {
    id: 'apple-music',
    label: 'Apple Music',
    url: 'https://music.apple.com',
    indented: true,
  },
];

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: 'youtube',
    label: 'youtube',
    url: 'https://www.youtube.com',
  },
  {
    id: 'spotify',
    label: 'spotify',
    url: 'https://open.spotify.com',
  },
  {
    id: 'facebook',
    label: 'facebook',
    url: 'https://www.facebook.com',
  },
  {
    id: 'instagram',
    label: 'instagram',
    url: 'https://www.instagram.com',
  },
];

export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: 'gallery-01',
    image: '/images/gallery-01.jpg',
    alt: 'Roberto Vaquero multiple exposure night convertible session under string lights',
    label: 'vaquero',
    labelAlign: 'right',
    row: 1,
    objectPosition: '50% 18%',
  },
  {
    id: 'gallery-02',
    image: '/images/gallery-02.jpg',
    alt: 'Close-up portrait of Roberto Vaquero alongside star-inlaid acoustic guitar neck',
    label: 'vaquero',
    labelAlign: 'right',
    row: 1,
    objectPosition: '50% 38%',
  },
  {
    id: 'gallery-03',
    image: '/images/gallery-03.jpg',
    alt: 'Studio Polaroid snapshot held in front of recording console',
    label: 'vaquero',
    labelAlign: 'right',
    row: 1,
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-04',
    image: '/images/gallery-04.jpg',
    alt: 'Roberto Vaquero seated in car trunk surrounded by cowboy boots',
    label: 'vaquero',
    labelAlign: 'left',
    row: 2,
    objectPosition: '50% 48%',
  },
  {
    id: 'gallery-05',
    image: '/images/gallery-05.jpg',
    alt: 'Roberto Vaquero performing live on stage under cobalt and white light beams',
    label: 'vaquero',
    labelAlign: 'left',
    row: 2,
    objectPosition: '50% 52%',
  },
  {
    id: 'gallery-06',
    image: '/images/gallery-06.jpg',
    alt: 'Roberto Vaquero playing acoustic guitar seated on a red convertible',
    label: 'vaquero',
    labelAlign: 'left',
    row: 2,
    objectPosition: '62% 35%',
  },
  {
    id: 'gallery-07',
    image: '/images/gallery-07.jpg',
    alt: 'Midnight balcony overlook bathed in deep violet light',
    label: 'vaquero',
    labelAlign: 'right',
    row: 3,
    objectPosition: '50% 54%',
  },
  {
    id: 'gallery-08',
    image: '/images/gallery-08.jpg',
    alt: 'Rehearsal room drum kit and electric bass setup',
    label: 'vaquero',
    labelAlign: 'right',
    row: 3,
    objectPosition: '50% 62%',
  },
  {
    id: 'gallery-09',
    image: '/images/gallery-09.jpg',
    alt: 'Roberto Vaquero and bandmates standing outdoors with mountain backdrop',
    label: 'vaquero',
    labelAlign: 'right',
    row: 3,
    objectPosition: '50% 50%',
  },
];
