import mysql from 'mysql2/promise';
import { writeFile } from 'node:fs/promises';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL is not configured.');
  process.exit(1);
}

const connection = await mysql.createConnection(databaseUrl);

try {
  const [rows] = await connection.execute(
    `SELECT companyName, contactName, email, phone, tradeCategory, city, website, createdAt
     FROM listing_requests
     ORDER BY createdAt DESC`
  );

  const records = Array.isArray(rows) ? rows : [];
  const csvHeader = 'company_name,contact_name,email,phone,trade_category,city,website,created_at\n';
  const csvBody = records
    .map((row) => {
      const values = [
        row.companyName,
        row.contactName,
        row.email,
        row.phone,
        row.tradeCategory,
        row.city,
        row.website ?? '',
        row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt ?? ''),
      ];

      return values
        .map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`)
        .join(',');
    })
    .join('\n');

  await writeFile(
    '/home/ubuntu/montreal-trades-directory/contractor-emails-export.csv',
    csvHeader + (csvBody ? csvBody + '\n' : ''),
    'utf8'
  );

  console.log(JSON.stringify({ count: records.length }, null, 2));
} finally {
  await connection.end();
}
