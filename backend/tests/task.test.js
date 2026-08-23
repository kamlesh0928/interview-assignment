require("./setup");
const request = require("supertest");
const app = require("../app");

const registerAndLogin = async (email) => {
  const res = await request(app).post("/api/auth/register").send({
    name: "Test User",
    email,
    password: "password123",
  });
  return res.body.token;
};

describe("Task API", () => {
  let token;

  beforeEach(async () => {
    token = await registerAndLogin("owner@example.com");
  });

  describe("POST /api/tasks", () => {
    it("creates a task for the authenticated user", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Write documentation", priority: "high" });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe("Write documentation");
      expect(res.body.status).toBe("todo");
      expect(res.body.priority).toBe("high");
    });

    it("rejects task creation without a title", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ description: "no title here" });

      expect(res.statusCode).toBe(400);
    });

    it("rejects unauthenticated task creation", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "Unauthorized task" });
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/tasks", () => {
    beforeEach(async () => {
      const tasks = [
        { title: "Task A", status: "todo" },
        { title: "Task B", status: "in-progress" },
        { title: "Task C", status: "done" },
      ];
      for (const t of tasks) {
        await request(app)
          .post("/api/tasks")
          .set("Authorization", `Bearer ${token}`)
          .send(t);
      }
    });

    it("returns only the authenticated user's tasks", async () => {
      const res = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.tasks).toHaveLength(3);
      expect(res.body.totalTasks).toBe(3);
    });

    it("does not return another user's tasks", async () => {
      const otherToken = await registerAndLogin("other@example.com");
      await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${otherToken}`)
        .send({ title: "Other user task" });

      const res = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${token}`);
      expect(res.body.tasks).toHaveLength(3);
    });

    it("filters tasks by status", async () => {
      const res = await request(app)
        .get("/api/tasks?status=done")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.tasks).toHaveLength(1);
      expect(res.body.tasks[0].title).toBe("Task C");
    });

    it("paginates results", async () => {
      const res = await request(app)
        .get("/api/tasks?page=1&limit=2")
        .set("Authorization", `Bearer ${token}`);

      expect(res.body.tasks).toHaveLength(2);
      expect(res.body.totalPages).toBe(2);
    });
  });

  describe("GET /api/tasks/:id", () => {
    it("returns 404 for a non-existent task", async () => {
      const res = await request(app)
        .get("/api/tasks/64b8f0f0f0f0f0f0f0f0f0f0")
        .set("Authorization", `Bearer ${token}`);
      expect(res.statusCode).toBe(404);
    });

    it("prevents a user from viewing another user's task", async () => {
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Private task" });

      const otherToken = await registerAndLogin("intruder@example.com");
      const res = await request(app)
        .get(`/api/tasks/${createRes.body._id}`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe("PUT /api/tasks/:id", () => {
    it("updates a task the user owns", async () => {
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Old title" });

      const res = await request(app)
        .put(`/api/tasks/${createRes.body._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "New title", status: "done" });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("New title");
      expect(res.body.status).toBe("done");
    });

    it("prevents updating another user's task", async () => {
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Owner task" });

      const otherToken = await registerAndLogin("hacker@example.com");
      const res = await request(app)
        .put(`/api/tasks/${createRes.body._id}`)
        .set("Authorization", `Bearer ${otherToken}`)
        .send({ title: "Hacked title" });

      expect(res.statusCode).toBe(403);
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("deletes a task the user owns", async () => {
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Delete me" });

      const res = await request(app)
        .delete(`/api/tasks/${createRes.body._id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);

      const getRes = await request(app)
        .get(`/api/tasks/${createRes.body._id}`)
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.statusCode).toBe(404);
    });

    it("prevents deleting another user's task", async () => {
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Protected task" });

      const otherToken = await registerAndLogin("sneaky@example.com");
      const res = await request(app)
        .delete(`/api/tasks/${createRes.body._id}`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(res.statusCode).toBe(403);
    });
  });
});
