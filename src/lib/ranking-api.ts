import { getDb } from '@/lib/db';
import type { Ranking } from '@/types/ranking';
import type { SubunitId } from '@/types/subunit';

type RankingRow = {
  place: number;
  ranked: number;
  first_name: string;
  last_name: string;
  subunit_ids: SubunitId[];
  score: number;
  is_me: boolean;
};

/** The TSYP ranking for the current season. */
export async function fetchRanking(): Promise<Ranking> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('ranking');
  if (error) throw error;

  const rows = data as RankingRow[];
  const members = rows.map((row) => ({
    place: row.place,
    name: `${row.first_name} ${row.last_name}`,
    subunitIds: row.subunit_ids,
    score: row.score,
    isMe: row.is_me,
  }));

  return { members, total: rows[0]?.ranked ?? 0, me: members.find((member) => member.isMe) };
}
