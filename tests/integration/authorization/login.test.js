import { api } from "../../setup/testClient.js";
import { newUser, newUserB } from "../../fixtures/user.fixture.js";

describe("Auth /api/auth/login", () => {
  it("Should login and access user profile", async () => {
    await api.post("/api/auth/register").send(newUser);

    const loginRes = await api.post("/api/auth/login").send({
      email: newUser.email,
      password: newUser.password,
    });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.data.accessToken).toBeDefined();

    const meRes = await api
      .get("/api/auth/user")
      .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`);

    expect(meRes.statusCode).toBe(200);
  });

  it("Should return 401 after wrong password", async () => {
    await api.post("/api/auth/register").send(newUser);

    const res = await api.post("/api/auth/login").send({
      email: newUser.email,
      password: "WrongPassword123",
    });

    expect(res.statusCode).toBe(401);
  });

   it("Should return 429 after 10 wrong requests", async () => {

    await api.post("/api/auth/register").send(newUser);

    for(let i = 0; i < 10; i ++){
      const res = await api.post("/api/auth/login").send({
      email: newUser.email,
      password: "WrongPassword123",
    });

    expect(res.statusCode).toBe(401);
    }


    const res1 = await api.post("/api/auth/login").send({
      email: newUser.email,
      password: newUser.password,
    });
    expect(res1.statusCode).toBe(429);
    expect(res1.body.message).toBe("Too many login attempts, please try again later")
  });

   it("Should return 200 for newUserB after 10 wrong requests of newUser", async () => {

    const registration =  await api.post("/api/auth/register").send(newUser);
    expect(registration.statusCode).toBe(201)

    const registrationB = await api.post("/api/auth/register").send(newUserB);
    expect(registrationB.statusCode).toBe(201)

    for(let i = 0; i < 10; i ++){
      const res = await api.post("/api/auth/login").send({
      email: newUser.email,
      password: "WrongPassword123",
    });

    expect(res.statusCode).toBe(401);
    }


    const res1 = await api.post("/api/auth/login").send({
      email: newUserB.email,
      password: newUserB.password,
    });
    expect(res1.statusCode).toBe(200);

     const res2 = await api.post("/api/auth/login").send({
      email: newUser.email,
      password: newUser.password,
    });

    expect(res2.statusCode).toBe(429)
  });
});