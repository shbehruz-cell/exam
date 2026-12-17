import "dotenv/config";
import { INestApplication } from "@nestjs/common";
import request = require("supertest");
// @ts-ignore
import { createTestApp } from "./utils/test-app";
// @ts-ignore
import { teardownTestApp } from "./utils/teardown";
import { DataSource } from "typeorm";
import bcrypt from "bcrypt";
// End To End

describe("BookCategoryAdminController (e2e)", () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let jwtToken: string;

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
    const password = await bcrypt.hash("password", 7);
    await dataSource.query(`
      INSERT INTO users ("username", "first_name", "last_name", "profile_image", "gender", "birth_date", "password")
      VALUES ('superadmin', 'Super', 'Admin', null, 'male', '2000-01-01', '${password}')
    `);
  });

  afterAll(async () => await teardownTestApp(app, dataSource));

  it("POST /auth/sign-in -> should respond with a jwt token and 201", async () => {
    const res = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ username: "superadmin", password: "password" })
      .expect(201);

    expect(res.body.data.access_token).toBeDefined();
    jwtToken = res.body.data.access_token;
  });
});
