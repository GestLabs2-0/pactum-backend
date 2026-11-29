import { buildTypeOrmConnectionOptions } from "@/shared/database/databaseOptions";

describe("buildTypeOrmConnectionOptions", () => {
  it("uses DATABASE_URL when provided", () => {
    const options = buildTypeOrmConnectionOptions({
      DATABASE_URL: "postgresql://user:pass@db.example:5432/pactum_test",
    });

    expect(options).toEqual({
      type: "postgres",
      url: "postgresql://user:pass@db.example:5432/pactum_test",
    });
  });

  it("falls back to individual DB_* variables and defaults", () => {
    const options = buildTypeOrmConnectionOptions({});

    expect(options).toEqual({
      type: "postgres",
      host: "localhost",
      port: 5432,
      username: "postgres",
      password: "postgres",
      database: "pactum",
    });
  });
});
