import { api } from "../../setup/testClient.js";

describe("error-handling API integration", ()=> {
  it("POST/api/products -- broken JSON --> 400", async () => {
    const res = await api
    .post("/api/products")
    .set("Content-type", "application/json")
    .send('{"email": "chef@test.com", "password": "LeakCheck_9f3a"')

    expect(res.statusCode).toBe(400)
    expect(JSON.stringify(res.body)).not.toContain("LeakCheck_9f3a")
    expect(res.body.message).toBe("Malformed JSON in request body")
    expect(res.body).toHaveProperty("requestId");
  })
})