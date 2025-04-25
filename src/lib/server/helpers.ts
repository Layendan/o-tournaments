import type { SQLChunk } from 'drizzle-orm';

import { sql } from 'drizzle-orm';

// Helper to build a JSON object from selected columns
export function jsonBuildObject<T extends Record<string, unknown>>(shape: T) {
	const chunks: SQLChunk[] = [];
	Object.entries(shape).forEach(([key, value], idx) => {
		if (idx > 0) chunks.push(sql.raw(`,`));
		chunks.push(sql.raw(`'${key}',`));
		chunks.push(sql`${value}`);
	});
	return sql`json_build_object(${sql.join(chunks)})`;
}

// https://gist.github.com/rphlmr/0d1722a794ed5a16da0fdf6652902b15
// Helper to aggregate JSON objects into an array
export function jsonAggBuildObject<T extends Record<string, unknown>>(shape: T, filter?: SQLChunk) {
	return filter
		? sql`coalesce(json_agg(${jsonBuildObject(shape)}) FILTER (WHERE ${filter}), '[]')`
		: sql`coalesce(json_agg(${jsonBuildObject(shape)}), '[]')`;
}
