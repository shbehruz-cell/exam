import { INestApplication } from "@nestjs/common";
import { DataSource } from "typeorm";
export async function teardownTestApp (app: INestApplication, datasource: DataSource) {
  await datasource.dropDatabase();
  await datasource.destroy();
  await app.close();
}
