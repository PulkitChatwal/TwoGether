import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const users = await sql`select id, name, email, image from "user" order by created_at desc limit 5`;
const accounts = await sql`select provider, provider_account_id, user_id from account order by user_id desc limit 5`;
console.log("USERS:", JSON.stringify(users, null, 2));
console.log("ACCOUNTS:", JSON.stringify(accounts, null, 2));
