import { execSync } from "node:child_process";
import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";

const DATASOURCES = {
  app: {
    name: "App (migraciones de esquema)",
    value: "app",
    path: "./src/shared/database/typeorm.config.ts",
    migrationsDir: "./src/shared/database/migrations",
  },
} as const;

const TASKS_CONFIG = [
  { name: "Run migrations", value: "run" },
  { name: "Revert last migration", value: "revert" },
  { name: "Revert ALL migrations", value: "revert-all" },
  { name: "Show migrations", value: "show" },
  { name: "Generate migration", value: "generate" },
] as const;

type Datasource = (typeof DATASOURCES)[keyof typeof DATASOURCES];

function runTypeorm(
  command: string,
  datasourcePath: string,
  extra = "",
): string {
  return `pnpm run typeorm migration:${command} -d ${datasourcePath} ${extra}`.trim();
}

function execCommand(cmd: string): void {
  execSync(cmd, { stdio: "inherit" });
}

function revertAll(datasourcePath: string): void {
  const cmd = runTypeorm("revert", datasourcePath);
  let hasMore = true;

  while (hasMore) {
    try {
      const result = execSync(cmd, { encoding: "utf8" });
      if (
        result.includes("No migrations") ||
        result.includes("no migrations")
      ) {
        hasMore = false;
      } else {
        console.log(result);
      }
    } catch {
      hasMore = false;
    }
  }

  console.log("Todas las migraciones han sido revertidas.");
}

async function selectFromList<T extends { name: string; value: string }>(
  rl: ReturnType<typeof createInterface>,
  message: string,
  choices: readonly T[],
): Promise<T> {
  console.log(`\n${message}`);
  choices.forEach((choice, idx) => {
    console.log(`  ${idx + 1}) ${choice.name}`);
  });
  const answer = await rl.question("Selecciona una opcion (numero): ");
  const index = Number.parseInt(answer.trim(), 10) - 1;
  const selected = choices[index];
  if (!selected) {
    throw new Error("Seleccion invalida");
  }
  return selected;
}

async function handleTask(
  rl: ReturnType<typeof createInterface>,
  task: string,
  datasource: Datasource,
): Promise<void> {
  switch (task) {
    case "run":
      execCommand(runTypeorm("run", datasource.path));
      break;
    case "revert":
      execCommand(runTypeorm("revert", datasource.path));
      break;
    case "revert-all":
      revertAll(datasource.path);
      break;
    case "show":
      execCommand(runTypeorm("show", datasource.path));
      break;
    case "generate": {
      const answer = await rl.question(
        "Nombre de la migracion (default: CoreSchema): ",
      );
      const filename = answer.trim() || "CoreSchema";
      const outMigration = `${datasource.migrationsDir}/${filename}`;
      execCommand(runTypeorm("generate", datasource.path, outMigration));
      break;
    }
    default:
      console.log("Tarea no soportada");
  }
}

async function main(): Promise<void> {
  const rl = createInterface({ input, output });
  try {
    const datasource = await selectFromList(
      rl,
      "¿Que DataSource quieres usar?",
      Object.values(DATASOURCES),
    );
    const task = await selectFromList(
      rl,
      "¿Que tarea quieres ejecutar?",
      TASKS_CONFIG,
    );
    await handleTask(rl, task.value, datasource);
  } finally {
    rl.close();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
