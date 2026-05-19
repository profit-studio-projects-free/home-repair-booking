const local = {
  handyman: {
    src: 'https://fundszap.com/home-repair-project/General%20Handyman%20Visit.png',
    alt: 'General Handyman Visit — repair technician working in a home',
  },
  plumbing: {
    src: 'https://fundszap.com/home-repair-project/Plumbing%20Repair%20Visit.png',
    alt: 'Plumbing Repair Visit — clean faucet and pipe repair scene',
  },
  electrical: {
    src: 'https://fundszap.com/home-repair-project/Electrical%20Repair%20Visit.png',
    alt: 'Electrical Repair Visit — safe electrical fixture work',
  },
  drywall: {
    src: 'https://fundszap.com/home-repair-project/Drywall%20%26%20Paint%20Repair.png',
    alt: 'Drywall & Paint Repair — wall patching and touch-up',
  },
  assembly: {
    src: 'https://fundszap.com/home-repair-project/Furniture%20Assembly.png',
    alt: 'Furniture Assembly — neat assembly setup',
  },
  consultation: {
    src: 'https://fundszap.com/home-repair-project/Home%20Repair%20Consultation%20.png',
    alt: 'Home Repair Consultation — technician inspecting a repair area with a homeowner',
  },
} as const;

const BY_NAME: Record<string, { src: string; alt: string }> = {
  'general handyman visit': local.handyman,
  'plumbing repair visit': local.plumbing,
  'electrical repair visit': local.electrical,
  'drywall & paint repair': local.drywall,
  'furniture assembly': local.assembly,
  'home repair consultation': local.consultation,
};

const KEYWORDS: Array<{ test: RegExp; src: string; alt: string }> = [
  { test: /plumb|faucet|sink|leak|pipe/i, ...local.plumbing },
  { test: /electric|outlet|wiring|fixture|light/i, ...local.electrical },
  { test: /drywall|paint|wall|patch/i, ...local.drywall },
  { test: /furniture|assembl|cabinet|shelf/i, ...local.assembly },
  { test: /consult|inspect|assess|estimate/i, ...local.consultation },
  { test: /handy|general|repair|maintenance|visit|service/i, ...local.handyman },
];

const FALLBACK = local.handyman;

export const imageForService = (name: string) => {
  const key = name.trim().toLowerCase();
  if (BY_NAME[key]) return BY_NAME[key];
  for (const k of KEYWORDS) if (k.test.test(name)) return { src: k.src, alt: k.alt };
  return FALLBACK;
};
