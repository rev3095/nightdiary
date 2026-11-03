import "dotenv/config";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { z } from "zod";
import mysql from "mysql2/promise";
import { themeImportSchema } from "../shared/theme";

// Only run explicitly. Does not run on application startup or overwrite existing rows.
async function main() {
  const files = process.argv.slice(2);
  if (!files.length)
    throw new Error(
      "사용법: pnpm exec tsx scripts/import-themes.ts data/*.json"
    );
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL이 필요합니다.");
  const arrays = await Promise.all(
    files.map(async file =>
      z
        .array(themeImportSchema)
        .max(10000)
        .parse(JSON.parse(await readFile(file, "utf8")))
    )
  );
  const rows = arrays.flat();
  const db = await mysql.createConnection(process.env.DATABASE_URL);
  let added = 0;
  try {
    await db.beginTransaction();
    for (const row of rows) {
      const identityHash = createHash("sha256")
        .update(
          `${row.region}|${row.store}|${row.title}`
            .normalize("NFKC")
            .toLocaleLowerCase()
        )
        .digest("hex");
      const [result] = await db.execute<mysql.ResultSetHeader>(
        "INSERT IGNORE INTO escapeThemes (identityHash,title,store,region,district,minutes,price,genre,sourceUrl,checkedAt) VALUES (?,?,?,?,?,?,?,?,?,?)",
        [
          identityHash,
          row.title,
          row.store,
          row.region,
          row.district,
          row.minutes ?? null,
          row.price ?? null,
          row.genre ?? null,
          row.sourceUrl,
          row.checkedAt,
        ]
      );
      added += result.affectedRows;
    }
    await db.commit();
    console.log(
      `카탈로그 ${rows.length}건 검증, ${added}건 추가, 기존 ${rows.length - added}건 유지.`
    );
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    await db.end();
  }
}
main().catch(error => {
  console.error(error instanceof Error ? error.message : "카탈로그 적재 실패");
  process.exitCode = 1;
});
