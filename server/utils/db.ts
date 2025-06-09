import pg from "pg";

const config = useRuntimeConfig()
const pool = new pg.Pool({
  connectionString: config.DATABASE_URL,
});

export default pool;
