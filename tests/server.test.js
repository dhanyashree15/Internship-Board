const request = require("supertest");
const app = require("../server");

describe("Internship API Tests", () => {

    test("GET internships should return 200", async () => {
        const response = await request(app)
            .get("/api/internships");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("GET internships should return data", async () => {
        const response = await request(app)
            .get("/api/internships");

        expect(response.body.data).toBeDefined();
        expect(Array.isArray(response.body.data)).toBe(true);
    });

    test("Invalid internship ID should return 404", async () => {
        const response = await request(app)
            .get("/api/internships/999999");

        expect(response.statusCode).toBe(404);
    });

    test("Invalid pagination should return 400", async () => {
        const response = await request(app)
            .get("/api/internships?page=-1");

        expect(response.statusCode).toBe(400);
    });

});
