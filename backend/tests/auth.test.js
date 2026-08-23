require("./setup");
const request = require("supertest");
const app = require("../app");

describe("Auth API", () => {
  const userPayload = {
    name: "Jane Doe",
    email: "jane@example.com",
    password: "password123",
  };

  describe("POST /api/auth/register", () => {
    it("registers a new user and returns a token", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send(userPayload);

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("token");
      expect(res.body.email).toBe(userPayload.email);
      expect(res.body).not.toHaveProperty("password");
    });

    it("rejects duplicate email registration", async () => {
      await request(app).post("/api/auth/register").send(userPayload);
      const res = await request(app)
        .post("/api/auth/register")
        .send(userPayload);

      expect(res.statusCode).toBe(400);
    });

    it("rejects registration with missing fields", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "x@x.com" });
      expect(res.statusCode).toBe(400);
    });

    it("rejects passwords shorter than 6 characters", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ ...userPayload, password: "123" });
      expect(res.statusCode).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(userPayload);
    });

    it("logs in with correct credentials", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: userPayload.email,
        password: userPayload.password,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty("token");
    });

    it("rejects login with wrong password", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: userPayload.email,
        password: "wrongpassword",
      });

      expect(res.statusCode).toBe(401);
    });

    it("rejects login for a non-existent user", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "nobody@example.com",
        password: "password123",
      });

      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/auth/profile", () => {
    it("rejects requests without a token", async () => {
      const res = await request(app).get("/api/auth/profile");
      expect(res.statusCode).toBe(401);
    });

    it("returns the logged-in user profile with a valid token", async () => {
      const registerRes = await request(app)
        .post("/api/auth/register")
        .send(userPayload);
      const token = registerRes.body.token;

      const res = await request(app)
        .get("/api/auth/profile")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.email).toBe(userPayload.email);
    });

    it("rejects requests with an invalid token", async () => {
      const res = await request(app)
        .get("/api/auth/profile")
        .set("Authorization", "Bearer invalid.token.here");

      expect(res.statusCode).toBe(401);
    });
  });
});
