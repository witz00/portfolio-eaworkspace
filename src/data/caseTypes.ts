type Text = { bold?: string; text: string };
type Picture = { src: string; alt: string; zoom?: string };
export type Anchor = { id: string; label: string };
export type Block = { anchor?: Anchor } & (
  | ({ kind: 'text' } & Text)
  | ({ kind: 'image' } & Picture)
  | { kind: 'list'; items: Text[] }
  | { kind: 'gallery'; images: Picture[] }
  | { kind: 'video'; src: string; label: string }
  | { kind: 'quote'; text: string; cite: string }
  | { kind: 'placeholder'; label: string; hint: string; first?: boolean }
  | { kind: 'demo' }
);
export type Section = { id: string; title: string; blocks: Block[] };
export type CaseData = {
  about: Section;
  task: Section;
  process: Section[];
  screens: Section;
  results: Section;
};
