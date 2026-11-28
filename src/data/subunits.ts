import type { Subunit, SubunitId } from '@/types/subunit';

export const SUBUNITS: Record<SubunitId, Subunit> = {
  sb: { id: 'sb', name: 'SB Board', solidBg: 'bg-sb', tintBg: 'bg-sb-tint', solidText: 'text-sb', onTintText: 'text-on-tint-icon' },
  cs: { id: 'cs', name: 'CS', solidBg: 'bg-cs', tintBg: 'bg-cs-tint', solidText: 'text-cs', onTintText: 'text-cs-dark' },
  ras: { id: 'ras', name: 'RAS', solidBg: 'bg-ras', tintBg: 'bg-ras-tint', solidText: 'text-ras', onTintText: 'text-ras' },
  ias: { id: 'ias', name: 'IAS', solidBg: 'bg-ias', tintBg: 'bg-ias-tint', solidText: 'text-ias', onTintText: 'text-ias' },
  pes: { id: 'pes', name: 'PES×PELS', solidBg: 'bg-pes', tintBg: 'bg-pes-tint', solidText: 'text-pes', onTintText: 'text-pes' },
  aess: { id: 'aess', name: 'AESS', solidBg: 'bg-aess', tintBg: 'bg-aess-tint', solidText: 'text-aess', onTintText: 'text-aess' },
  sight: { id: 'sight', name: 'SIGHT', solidBg: 'bg-sight', tintBg: 'bg-sight-tint', solidText: 'text-sight', onTintText: 'text-sight' },
  embs: { id: 'embs', name: 'EMBS', solidBg: 'bg-embs', tintBg: 'bg-embs-tint', solidText: 'text-embs', onTintText: 'text-embs' },
  wie: { id: 'wie', name: 'WIE', solidBg: 'bg-wie', tintBg: 'bg-wie-tint', solidText: 'text-wie', onTintText: 'text-wie' },
};
