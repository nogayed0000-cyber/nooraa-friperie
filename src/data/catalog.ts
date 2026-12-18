export type Category = 'Femmes' | 'Hommes' | 'Enfants';

export type ProductCondition = 'Très bon état' | 'Bon état';

export type InfoSectionKey =
  | 'about'
  | 'delivery'
  | 'contact'
  | 'returns'
  | 'faq'
  | 'account';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  subCategory: string;
  image: string;
  size: string;
  condition: ProductCondition;
  fabric: string;
  color: string;
  description: string;
  stock: number;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'Paiement à la livraison' | 'Wave' | 'Orange Money';
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export const CATEGORIES: Category[] = ['Femmes', 'Hommes', 'Enfants'];

export const DELIVERY_FEE = 1500;
export const FREE_DELIVERY_THRESHOLD = 10000;

export const PRODUCTS: Product[] = [
  {
    id: 'robe-fleurie-rouge',
    name: 'Robe fleurie rouge',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_fleurie_rouge_1797613734699.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'viscose',
    color: 'rouge bordeaux et blanc',
    description:
      'Robe cache-cœur à manches papillon, ceinture à nouer et bas volanté. Élégante pour une cérémonie ou un dimanche.',
    stock: 1,
    featured: true,
  },
  {
    id: 'chemise-lin-beige',
    name: 'Chemise en lin beige',
    price: 2000,
    category: 'Hommes',
    subCategory: 'Chemises',
    image: '/src/assets/images/chemise_lin_beige_1797613736129.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'lin et coton',
    color: 'beige sable naturel',
    description:
      'Chemise oversize couleur sable naturel avec poche poitrine et manches retroussables. Matière respirante idéale pour un style décontracté ou habillé.',
    stock: 1,
    featured: true,
  },
  {
    id: 'ensemble-jean-cargo',
    name: 'Ensemble jean cargo',
    price: 3500,
    category: 'Hommes',
    subCategory: 'Ensembles',
    image: '/src/assets/images/ensemble_jean_cargo_hd_1797614187843.jpg',
    size: 'L',
    condition: 'Bon état',
    fabric: 'denim coton épais',
    color: 'bleu indigo brut',
    description:
      'Ensemble assorti veste boutonnée et pantalon cargo en denim bleu brut avec surpiqûres contrastées. Coupe droite confortable.',
    stock: 1,
  },
  {
    id: 'jean-evase-taille-croisee',
    name: 'Jean évasé taille croisée',
    price: 3500,
    category: 'Femmes',
    subCategory: 'Jeans',
    image: '/src/assets/images/jean_evase_taille_croisee_1797613736291.jpg',
    size: '38',
    condition: 'Bon état',
    fabric: 'denim coton épais',
    color: 'bleu indigo délavé',
    description:
      'Jean large à taille haute asymétrique boutonnée, délavage indigo naturel et belles coutures apparentes. Coupe moderne qui allonge la silhouette.',
    stock: 1,
    featured: true,
  },
  {
    id: 'jupe-ecossaise-rouge',
    name: 'Jupe écossaise rouge',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Jupes',
    image: '/src/assets/images/jupe_ecossaise_rouge_hd_1797614189167.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'coton et laine mélangée',
    color: 'rouge écossais et vert',
    description:
      'Jupe midi évasée à motif tartan rouge et vert avec ceinture à nouer à la taille. Tombé structuré et chaleureux.',
    stock: 1,
  },
  {
    id: 'jupe-zigzag-noir-blanc',
    name: 'Jupe zigzag noir et blanc',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Jupes',
    image: '/src/assets/images/jupe_zigzag_noir_blanc_hd_1797614189623.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'coton structuré',
    color: 'noir et blanc',
    description:
      'Jupe trapèze graphique à chevrons noirs et blancs, taille haute boutonnée. Facile à associer avec un haut uni.',
    stock: 1,
  },
  {
    id: 'ensemble-garcon-chic',
    name: 'Ensemble garçon chic',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Ensembles',
    image: '/src/assets/images/ensemble_garcon_chic_hd_1797614189821.jpg',
    size: '4 ans',
    condition: 'Très bon état',
    fabric: 'coton léger',
    color: 'bleu marine et beige',
    description:
      'Tenue de cérémonie composée d’une chemisette bleu marine à nœud papillon, d’un short beige et de bretelles assorties.',
    stock: 1,
  },
  {
    id: 'robe-vichy-noir-blanc',
    name: 'Robe vichy noir et blanc',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_vichy_noir_blanc_hd_1797614190849.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'coton popeline',
    color: 'noir et blanc vichy',
    description:
      'Robe patineuse rétro à carreaux vichy noirs et blancs, fines bretelles et ceinture nouée à la taille.',
    stock: 1,
  },
  {
    id: 'jupe-plissee-verte',
    name: 'Jupe plissée verte',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Jupes',
    image: '/src/assets/images/jupe_plissee_verte_hd_1797614191130.jpg',
    size: 'S',
    condition: 'Très bon état',
    fabric: 'polyester fluide',
    color: 'vert émeraude',
    description:
      'Jupe courte plissée vert émeraude à taille haute nette. Pièce dynamique et facile à entretenir.',
    stock: 1,
  },
  {
    id: 'jupe-longue-boutonnee',
    name: 'Jupe longue boutonnée',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Jupes',
    image: '/src/assets/images/jupe_longue_boutonnee_hd_1797615286335.jpg',
    size: 'M',
    condition: 'Bon état',
    fabric: 'tweed doux mélangé',
    color: 'marron chiné',
    description:
      'Jupe longue marron chiné boutonnée sur tout le devant avec taille haute flatteuse. Idéale pour une tenue élégante.',
    stock: 1,
  },
  {
    id: 'jupe-evasee-orange',
    name: 'Jupe évasée orange',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Jupes',
    image: '/src/assets/images/jupe_evasee_orange_hd_1797615294133.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'flanelle de coton',
    color: 'orange brûlé et ocre',
    description:
      'Jupe midi évasée à carreaux ocre, orange brûlé et marine. Coupe confortable avec taille élastiquée au dos.',
    stock: 1,
  },
  {
    id: 'robe-tartan-rouge',
    name: 'Robe tartan rouge',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_tartan_rouge_hd_1797615288390.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'coton doux',
    color: 'rouge et noir tartan',
    description:
      'Robe cintrée évasée à carreaux rouges et noirs, manches courtes et ceinture assortie à la taille.',
    stock: 1,
  },
  {
    id: 'robe-retro-pois',
    name: 'Robe rétro à pois',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_retro_pois_hd_1797615287744.jpg',
    size: 'M',
    condition: 'Bon état',
    fabric: 'coton extensible',
    color: 'bleu marine et blanc',
    description:
      'Robe midi style années 50 bleu marine à pois blancs, col revers et boutonnage nacré sur le buste.',
    stock: 1,
  },
  {
    id: 'robe-fleurie-bleue',
    name: 'Robe fleurie bleue',
    price: 2500,
    category: 'Femmes',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_fleurie_bleue_hd_1797615289622.jpg',
    size: 'L',
    condition: 'Très bon état',
    fabric: 'viscose légère',
    color: 'bleu pétrole et rouge',
    description:
      'Robe mi-longue bleu pétrole à fleurs rouges et vertes, manches 3/4 et col V boutonné.',
    stock: 1,
  },
  {
    id: 'robe-mariniere',
    name: 'Robe marinière',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_mariniere_hd_1797615289929.jpg',
    size: '8 ans',
    condition: 'Très bon état',
    fabric: 'coton piqué',
    color: 'bleu marine et blanc',
    description:
      'Robe bleu marine esprit marin avec col carré rayé blanc, nœud contrasté et double liseré sur l’ourlet.',
    stock: 1,
  },
  {
    id: 'robe-fillette-perles',
    name: 'Robe fillette à perles',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Robes',
    image: '/src/assets/images/robe_fillette_perles_hd_1797615572788.jpg',
    size: '6 ans',
    condition: 'Très bon état',
    fabric: 'satin de coton',
    color: 'bleu roi et perles',
    description:
      'Robe de fête bleu roi à épaules volantées et taille soulignée d’un galon de perles nacrées.',
    stock: 1,
  },
  {
    id: 'salopette-jupe-jean',
    name: 'Salopette jupe en jean',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Salopettes',
    image: '/src/assets/images/salopette_jupe_jean_hd_1797615572131.jpg',
    size: '4 ans',
    condition: 'Bon état',
    fabric: 'denim souple et coton',
    color: 'jean bleu et blanc',
    description:
      'Ensemble composé d’un t-shirt blanc à manches courtes et d’une robe-salopette en jean bleu plissée.',
    stock: 1,
  },
  {
    id: 'pantalon-cargo-creme',
    name: 'Pantalon cargo crème',
    price: 3500,
    category: 'Hommes',
    subCategory: 'Pantalons',
    image: '/src/assets/images/pantalon_cargo_creme_hd_1797615573380.jpg',
    size: 'L',
    condition: 'Très bon état',
    fabric: 'sergé de coton',
    color: 'crème écru',
    description:
      'Pantalon cargo large écru avec poches latérales à rabat et taille boutonnée. Coupe streetwear très confortable.',
    stock: 1,
  },
  {
    id: 'jean-cargo-marron',
    name: 'Jean cargo marron',
    price: 3500,
    category: 'Hommes',
    subCategory: 'Jeans',
    image: '/src/assets/images/jean_cargo_marron_hd_1797615573460.jpg',
    size: 'M',
    condition: 'Bon état',
    fabric: 'denim lavé',
    color: 'marron vintage',
    description:
      'Jean cargo ample marron délavé effet vintage avec poches plaquées sur les cuisses.',
    stock: 1,
  },
  {
    id: 'veste-jean-capuche',
    name: 'Veste en jean à capuche',
    price: 4000,
    category: 'Hommes',
    subCategory: 'Vestes',
    image: '/src/assets/images/veste_jean_capuche_hd_1797615575091.jpg',
    size: 'L',
    condition: 'Bon état',
    fabric: 'denim bleu lavé',
    color: 'bleu denim délavé',
    description:
      'Veste en jean coupe décontractée avec capuche intégrée, grandes poches plaquées et boutons métalliques.',
    stock: 1,
  },
  {
    id: 'veste-jean-marine',
    name: 'Veste en jean marine',
    price: 4000,
    category: 'Hommes',
    subCategory: 'Vestes',
    image: '/src/assets/images/veste_jean_marine_hd_1797615575460.jpg',
    size: 'M',
    condition: 'Très bon état',
    fabric: 'denim épais',
    color: 'bleu marine délavé',
    description:
      'Veste camionneur en denim bleu foncé délavé avec poches poitrine à rabat et finitions soignées.',
    stock: 1,
  },
  {
    id: 'ensemble-jean-gris',
    name: 'Ensemble jean gris',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Ensembles',
    image: '/src/assets/images/ensemble_jean_gris_hd_1797615692048.jpg',
    size: '5 ans',
    condition: 'Bon état',
    fabric: 'denim coton doux',
    color: 'gris délavé',
    description:
      'Ensemble enfant gris délavé comprenant une veste boutonnée et un pantalon assorti à taille élastiquée.',
    stock: 1,
  },
  {
    id: 'ensemble-short-croix',
    name: 'Ensemble short croix',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Ensembles',
    image: '/src/assets/images/ensemble_short_croix_hd_1797615692599.jpg',
    size: '4 ans',
    condition: 'Très bon état',
    fabric: 'denim léger',
    color: 'jean clair et blanc',
    description:
      'Ensemble d’été chemisette manches courtes et short en jean clair orné de motifs brodés blancs.',
    stock: 1,
  },
  {
    id: 'ensemble-gilet-king',
    name: 'Ensemble gilet King',
    price: 3000,
    category: 'Enfants',
    subCategory: 'Ensembles',
    image: '/src/assets/images/ensemble_gilet_king_hd_1797615693495.jpg',
    size: '3 ans',
    condition: 'Très bon état',
    fabric: 'denim et jersey coton',
    color: 'jean bleu et blanc',
    description:
      'Ensemble 3 pièces comprenant un gilet sans manches en jean brodé, un t-shirt blanc et un short en denim assorti.',
    stock: 1,
  },
];

export const FEATURED_PRODUCTS: Product[] = [
  PRODUCTS[0], // Robe fleurie rouge
  PRODUCTS[3], // Jean évasé taille croisée
  PRODUCTS[1], // Chemise en lin beige
];

export const ALL_SIZES: string[] = [
  'S',
  'M',
  'L',
  '38',
  '3 ans',
  '4 ans',
  '5 ans',
  '6 ans',
  '8 ans',
];

export const ALL_CONDITIONS: ProductCondition[] = ['Très bon état', 'Bon état'];

export function formatFCFA(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

export const INFO_SECTIONS: Record<
  Exclude<InfoSectionKey, 'account'>,
  { title: string; subtitle: string; paragraphs: string[]; highlights?: { label: string; value: string }[] }
> = {
  about: {
    title: 'À propos',
    subtitle: 'Une mode de seconde main choisie avec soin.',
    paragraphs: [
      'Noor Friperie sélectionne des pièces uniques, lavées, repassées et contrôlées avant leur mise en ligne. Chaque article est photographié fidèlement pour commander sans mauvaise surprise.',
      'Notre mission est simple : rendre la friperie en ligne agréable, accessible et fiable, avec des prix justes en FCFA et une commande en un clic.',
    ],
  },
  delivery: {
    title: 'Livraison',
    subtitle: 'Rapide et suivie à domicile.',
    paragraphs: [
      'Les commandes confirmées avant 15h sont préparées le jour même. Le livreur vous contacte par téléphone avant son passage pour confirmer le créneau.',
    ],
    highlights: [
      { label: 'Dakar & environs', value: '24h · 1 500 FCFA' },
      { label: 'Régions', value: '48h à 72h · selon zone' },
      { label: 'Livraison offerte', value: 'Dès 10 000 FCFA d’achat' },
    ],
  },
  contact: {
    title: 'Contact',
    subtitle: 'Une question sur une taille ou une commande ?',
    paragraphs: [
      'Notre équipe est disponible du lundi au samedi de 9h à 19h pour vous aider à choisir votre pièce ou suivre une livraison.',
    ],
    highlights: [
      { label: 'Téléphone / WhatsApp', value: '+221 77 000 00 00' },
      { label: 'E-mail', value: 'bonjour@noorfriperie.sn' },
      { label: 'Réseaux', value: '@noorfriperie' },
    ],
  },
  returns: {
    title: 'Retours',
    subtitle: 'Échange simple sous 48 heures.',
    paragraphs: [
      'Si une pièce présente un défaut non signalé ou ne correspond pas à la taille annoncée, vous disposez de 48h après réception pour demander un échange ou un avoir.',
      'L’article doit être retourné non porté et dans l’état exact de réception.',
    ],
  },
  faq: {
    title: 'FAQ',
    subtitle: 'Les réponses aux questions les plus fréquentes.',
    paragraphs: [
      'Les articles sont-ils en plusieurs exemplaires ? La majorité de nos trouvailles sont des pièces uniques : lorsqu’une pièce est commandée, elle n’est plus disponible.',
      'Comment régler ma commande ? Vous pouvez payer à la livraison en espèces, par Wave ou par Orange Money lors de la validation.',
      'Les vêtements sont-ils prêts à porter ? Oui, chaque pièce est triée, nettoyée et vérifiée avant l’expédition.',
    ],
  },
};
