import en from './i18n.en.json';

export type Dict = typeof en;

export function getDict(): Dict {
  return en;
}

export interface MissionMeta {
  id: number;
  icon: 'flashlight' | 'battery' | 'lightbulb' | 'wrench' | 'compass' | 'shield';
  ncertCode: string;
}

export const MISSIONS: MissionMeta[] = [
  { id: 1, icon: 'flashlight', ncertCode: '3.1' },
  { id: 2, icon: 'battery', ncertCode: '3.2.1–3.2.2' },
  { id: 3, icon: 'lightbulb', ncertCode: '3.2.3–3.2.4' },
  { id: 4, icon: 'wrench', ncertCode: '3.2.5–3.2.6' },
  { id: 5, icon: 'compass', ncertCode: '3.3' },
  { id: 6, icon: 'shield', ncertCode: '3.4' },
];

export interface ConductionMaterial {
  id: string;
  name: string;
  conductive: boolean;
  category: 'Metal' | 'Carbon' | 'Rubber' | 'Plastic' | 'Wood' | 'Glass';
  fact: string;
  color: string;
}

export const CONDUCTION_MATERIALS: ConductionMaterial[] = [
  { id: 'coin', name: 'Metal Coin', conductive: true, category: 'Metal', fact: 'Coins are metal alloys—electrons flow easily.', color: '#F59E0B' },
  { id: 'eraser', name: 'Rubber Eraser', conductive: false, category: 'Rubber', fact: 'Rubber blocks electric current (great insulator!).', color: '#F472B6' },
  { id: 'foil', name: 'Aluminium Foil', conductive: true, category: 'Metal', fact: 'Aluminium is a strong metallic conductor used in power cables.', color: '#CBD5E1' },
  { id: 'ruler', name: 'Plastic Ruler', conductive: false, category: 'Plastic', fact: 'Plastic resists current, so wires are coated with it.', color: '#38BDF8' },
  { id: 'graphite', name: 'Graphite Pencil Lead', conductive: true, category: 'Carbon', fact: 'Surprise! Graphite is a non-metal that still conducts electricity.', color: '#475569' },
  { id: 'nail', name: 'Iron Nail', conductive: true, category: 'Metal', fact: 'Iron is a metal conductor, completing the circuit.', color: '#64748B' },
  { id: 'wood', name: 'Dry Wooden Stick', conductive: false, category: 'Wood', fact: 'Dry wood is an insulator (wet wood can conduct!).', color: '#B45309' },
  { id: 'glass', name: 'Glass Strip', conductive: false, category: 'Glass', fact: 'Glass stops current—used on tall power-line towers.', color: '#BAE6FD' },
  { id: 'copper', name: 'Copper Strip', conductive: true, category: 'Metal', fact: 'Copper is the #1 choice inside household wires.', color: '#D97706' },
  { id: 'key', name: 'Brass Key', conductive: true, category: 'Metal', fact: 'Brass (copper + zinc) conducts electricity smoothly.', color: '#EAB308' },
];
