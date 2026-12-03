import { test, expect, type APIRequestContext } from "@playwright/test";

const endpoint = "/api/v1/tasks";
const newTask = {
  title: "Test title",
  description: "Test description",
  status: "TODO",
};

type Task = { id: number; title: string; description: string; status: string };

async function createTask(
  request: APIRequestContext,
  overrides: Partial<Omit<Task, "id">> = {},
): Promise<Task> {
  const response = await request.post(endpoint, { data: { ...newTask, ...overrides } });
  expect(response.status()).toBe(201);
  return response.json();
}

test.describe("API tests", () => {

  test.describe("POST /tasks", () => {

    test("Creates a task (201)", async ({ request }) => {
      const body = await createTask(request);
      expect(body).toMatchObject(newTask);
      expect(body.id).toBeDefined();
      await request.delete(`${endpoint}/${body.id}`);
    });

    test("Rejects a task without a title (400)", async ({ request }) => {
      const response = await request.post(endpoint, { data: { description: "no title" } });
      expect(response.status()).toBe(400);
      expect(await response.json()).toHaveProperty("error");
    });

    test("Rejects an invalid status (400)", async ({ request }) => {
      const response = await request.post(endpoint, { data: { ...newTask, status: "NOPE" } });
      expect(response.status()).toBe(400);
    });

  });

  test.describe("GET /tasks/{id}", () => {

    test("Returns the task (200)", async ({ request }) => {
      const createdTask = await createTask(request);
      const response = await request.get(`${endpoint}/${createdTask.id}`);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(createdTask);
      await request.delete(`${endpoint}/${createdTask.id}`);
    });

    test("Returns not found (404) for an unknown ID", async ({ request }) => {
      const response = await request.get(`${endpoint}/999999`);
      expect(response.status()).toBe(404);
    });

  });

  test.describe("PUT /tasks/{id}", () => {

    test("Updates the task (200)", async ({ request }) => {
      const createdTask = await createTask(request);
      const updateData = { title: "Updated title", description: "Updated description", status: "DONE" };
      const response = await request.put(`${endpoint}/${createdTask.id}`, { data: updateData });
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ id: createdTask.id, ...updateData });
      const updatedTask = await request.get(`${endpoint}/${createdTask.id}`);
      expect((await updatedTask.json()).status).toBe("DONE");
      await request.delete(`${endpoint}/${createdTask.id}`);
    });

    test("Rejects an invalid update (400)", async ({ request }) => {
      const createdTask = await createTask(request);
      const response = await request.put(`${endpoint}/${createdTask.id}`, { data: { title: "" } });
      expect(response.status()).toBe(400);
      await request.delete(`${endpoint}/${createdTask.id}`);
    });

    test("Returns not found (404) for an unknown ID", async ({ request }) => {
      const response = await request.put(`${endpoint}/999999`, { data: newTask });
      expect(response.status()).toBe(404);
    });

  });

  test.describe("DELETE /tasks/{id}", () => {

    test("Deletes the task (204) and it is gone afterwards", async ({ request }) => {
      const createdTask = await createTask(request);
      const response = await request.delete(`${endpoint}/${createdTask.id}`);
      expect(response.status()).toBe(204);
      expect((await request.get(`${endpoint}/${createdTask.id}`)).status()).toBe(404);
    });

    test("Returns not found (404) for an unknown ID", async ({ request }) => {
      const response = await request.delete(`${endpoint}/999999`);
      expect(response.status()).toBe(404);
    });

  });

});
