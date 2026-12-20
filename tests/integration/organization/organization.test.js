import { createAdmin } from "../../helpers/auth.helper.js"
import { api } from "../../setup/testClient"

describe("Organization flow tests", () => {
  it("GET/api/organization/me -> 200", async () => {
    const token = await createAdmin()

    const res = await api
      .get(`/api/organizations/me`)
      .set("Authorization", `Bearer ${token}`)

    expect(res.statusCode).toBe(200)
    expect(res.body.data.currency).toBe("PLN")
  });

  it("PATCH/api/organization/me name only -> currency unchanged", async () => {
    const token = await createAdmin()

    const res = await api
      .patch(`/api/organizations/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "New Org Name1" })

    expect(res.statusCode).toBe(200)
    expect(res.body.data.currency).toBe("PLN")
  });

  it("PATCH/api/organization/me currency only -> name unchanged", async () => {
    const token = await createAdmin()

    const before = await api.get("/api/organizations/me").set("Authorization", `Bearer ${token}`)

    const originalName = before.body.data.name

    const res = await api
      .patch(`/api/organizations/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({ currency: "USD" })

    expect(res.statusCode).toBe(200)
    expect(res.body.data.name).toBe(originalName)
  });


  it("PATCH/api/organization/me -> 400", async () => {
    const token = await createAdmin()

    const res = await api
      .patch(`/api/organizations/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({})

    expect(res.statusCode).toBe(400)
  });

   it("PATCH/api/organization/me -> currency value is null -> 400", async () => {
    const token = await createAdmin()

    const res = await api
      .patch(`/api/organizations/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({currency: null})

    expect(res.statusCode).toBe(400)
  });

  it("PATCH/api/organization/me -> currency value is XYZ -> 400", async () => {
    const token = await createAdmin()

    const res = await api
      .patch(`/api/organizations/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({currency: "XYZ"})

    expect(res.statusCode).toBe(400)
  });

  it("PATCH/api/organization/me -> orgA , orgB", async () => {
    const orgA = await createAdmin()
    const orgB = await createAdmin()

    const resA = await api
      .patch(`/api/organizations/me`)
      .set("Authorization", `Bearer ${orgA}`)
      .send({name: "OrgA name", currency: "USD"})

      expect (resA.body.data.currency).toBe("USD")

    const resB = await api
      .get(`/api/organizations/me`)
      .set("Authorization", `Bearer ${orgB}`)

      expect (resB.body.data.currency).toBe("PLN")

  });

  it("GET/api/organizations/me - without token -> 401", async () => {
    const res = await api
      .get("/api/organizations/me")

    expect(res.statusCode).toBe(401)
  });

  it("PATCH/api/organizations/me - empty name -> 400", async () => {
    const token = await createAdmin()

    const res = await api
      .patch("/api/organizations/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: null })

    expect(res.statusCode).toBe(400)
    expect(res.body.errors[0].message).toBe("Organization name is required")
  });
});

