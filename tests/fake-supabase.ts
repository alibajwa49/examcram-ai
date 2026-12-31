// A tiny in-memory stand-in for Supabase, so tests run the real query code.
// Use with: vi.mock("@/lib/db/supabase", () => import("./fake-supabase"));

export type Row = Record<string, unknown>;

export const db: { tables: Record<string, Row[]> } = { tables: {} };

export const supabaseAdmin = {
  from(table: string) {
    const filters: [string, unknown][] = [];
    let action = "select";
    let payload: Row | Row[] = {};
    const run = () => {
      const all = (db.tables[table] ??= []);
      const matches = all.filter((r) => filters.every(([c, v]) => r[c] === v));
      if (action === "insert") {
        const added = [payload].flat();
        all.push(...added);
        return { data: added, error: null };
      }
      if (action === "update") matches.forEach((r) => Object.assign(r, payload));
      if (action === "delete") db.tables[table] = all.filter((r) => !matches.includes(r));
      return { data: matches, error: null };
    };
    const act = (name: string) => (value: Row | Row[] = {}) => {
      action = name;
      payload = value;
      return query;
    };
    const query = {
      select: () => query,
      order: () => query,
      eq: (column: string, value: unknown) => (filters.push([column, value]), query),
      insert: act("insert"),
      upsert: act("insert"),
      update: act("update"),
      delete: act("delete"),
      single: async () => {
        const row = run().data[0];
        return row ? { data: row, error: null } : { data: null, error: { message: "none" } };
      },
      then: (resolve: (value: unknown) => void) => resolve(run()),
    };
    return query;
  },
};
