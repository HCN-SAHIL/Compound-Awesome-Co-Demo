export interface HeroPanel {
  id: 'panel-1' | 'panel-2' | 'panel-3';
  label: string;
  title: string;
  badge: string;
  image: string;
}

export const DEFAULT_HERO_PANELS: HeroPanel[] = [
  {
    id: 'panel-1',
    label: 'Panel 01',
    title: 'Mk. I Iron-Oxide Helm',
    badge: 'Collectibles',
    image: '/images/iron-man-mk1.jpg',
  },
  {
    id: 'panel-2',
    label: 'Panel 02',
    title: 'Armory Batarang Kit',
    badge: 'Cosplay Props',
    image: '/images/batarang-kit.jpg',
  },
  {
    id: 'panel-3',
    label: 'Panel 03',
    title: 'Bespoke Forge Work',
    badge: 'Custom',
    image: '/images/custom-showcase.jpg',
  },
];
