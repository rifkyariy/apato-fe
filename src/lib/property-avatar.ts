export const propertyAvatarClass = (index: number) => ['pav--primary', 'pav--hatch', 'pav--dark'][index % 3];

/** "Kos Melati" → "KM" */
export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
