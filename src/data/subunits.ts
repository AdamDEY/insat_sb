import type { Subunit, SubunitId } from '@/types/subunit';

export const SUBUNITS: Record<SubunitId, Subunit> = {
  sb: { id: 'sb', name: 'SB Board', solidBg: 'bg-sb', tintBg: 'bg-sb-tint', solidText: 'text-sb', onTintText: 'text-on-tint-icon', tintText: 'text-sb-tint', heroButtonBg: 'bg-sb-dark', heroRing: 'border-brand-ring' },
  cs: { id: 'cs', name: 'CS', solidBg: 'bg-cs', tintBg: 'bg-cs-tint', solidText: 'text-cs', onTintText: 'text-cs-dark', tintText: 'text-cs-tint', heroButtonBg: 'bg-cs-dark', heroRing: 'border-cs-ring' },
  ras: { id: 'ras', name: 'RAS', solidBg: 'bg-ras', tintBg: 'bg-ras-tint', solidText: 'text-ras', onTintText: 'text-ras', tintText: 'text-ras-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
  ias: { id: 'ias', name: 'IAS', solidBg: 'bg-ias', tintBg: 'bg-ias-tint', solidText: 'text-ias', onTintText: 'text-ias', tintText: 'text-ias-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
  pes: { id: 'pes', name: 'PES×PELS', solidBg: 'bg-pes', tintBg: 'bg-pes-tint', solidText: 'text-pes', onTintText: 'text-pes', tintText: 'text-pes-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
  aess: { id: 'aess', name: 'AESS', solidBg: 'bg-aess', tintBg: 'bg-aess-tint', solidText: 'text-aess', onTintText: 'text-aess', tintText: 'text-aess-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
  sight: { id: 'sight', name: 'SIGHT', solidBg: 'bg-sight', tintBg: 'bg-sight-tint', solidText: 'text-sight', onTintText: 'text-sight', tintText: 'text-sight-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
  embs: { id: 'embs', name: 'EMBS', solidBg: 'bg-embs', tintBg: 'bg-embs-tint', solidText: 'text-embs', onTintText: 'text-embs', tintText: 'text-embs-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
  wie: { id: 'wie', name: 'WIE', solidBg: 'bg-wie', tintBg: 'bg-wie-tint', solidText: 'text-wie', onTintText: 'text-wie', tintText: 'text-wie-tint', heroButtonBg: 'bg-black/20', heroRing: 'border-white/15' },
};
