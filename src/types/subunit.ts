export type SubunitId =
  | 'sb' | 'cs' | 'ras' | 'ias' | 'pes' | 'aess' | 'sight' | 'embs' | 'wie';

export type Subunit = {
  id: SubunitId;
  /** Always shown next to the colour: colour alone never identifies a host. */
  name: string;
  /** Full literal class names so Tailwind can find them. */
  solidBg: string;
  tintBg: string;
  solidText: string;
  /** Text on the tint at small sizes, e.g. avatar initials. */
  onTintText: string;
  /** Hero header: its small text, button fill and ring decoration. */
  tintText: string;
  heroButtonBg: string;
  heroRing: string;
};
