import request from "supertest";
import mongoose from "mongoose";
import app from "../server";
import { Transcription } from "../models/Transcription.model";

const API_VERSION = process.env.API_VERSION || "v1";
const baseEndpoint = `/api/${API_VERSION}/transcription`;

describe("POST /api/v1/transcription", () => {
  const endpoint = `${baseEndpoint}`;

  beforeAll(async () => {
    const mongoUri =
      process.env.MONGODB_TEST_URI ||
      process.env.MONGODB_URI?.replace("/voiceowl", "/voiceowl_test") ||
      "mongodb://localhost:27017/voiceowl_test";
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should create a transcription successfully", async () => {
    const audioUrl = "https://example.com/sample.mp3";

    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl })
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty("_id");
    expect(typeof response.body.data._id).toBe("string");

    const transcription = await Transcription.findById(response.body.data._id);
    expect(transcription).toBeTruthy();
    expect(transcription?.audioUrl).toBe(audioUrl);
    expect(transcription?.transcription).toBe("transcribed text");
    expect(transcription?.createdAt).toBeDefined();
  });

  it("should return 400 if audioUrl is missing", async () => {
    const response = await request(app).post(endpoint).send({}).expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain("audioUrl");
  });

  it("should return 400 if audioUrl is not a string", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl: 123 })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain("audioUrl");
  });

  it("should save transcription to MongoDB with correct fields", async () => {
    const audioUrl = "https://example.com/test.mp3";

    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl })
      .expect(201);

    const transcription = await Transcription.findById(response.body.data._id);
    expect(transcription).toBeTruthy();
    expect(transcription?.audioUrl).toBe(audioUrl);
    expect(transcription?.transcription).toBe("transcribed text");
    expect(transcription?.createdAt).toBeInstanceOf(Date);
  });
});

describe("GET /api/v1/transcription/recent", () => {
  const endpoint = `${baseEndpoint}/recent`;

  beforeAll(async () => {
    const mongoUri =
      process.env.MONGODB_TEST_URI ||
      process.env.MONGODB_URI?.replace("/voiceowl", "/voiceowl_test") ||
      "mongodb://localhost:27017/voiceowl_test";
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    await Transcription.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should return transcriptions from the last 30 days by default", async () => {
    const now = new Date();
    const twentyDaysAgo = new Date(now);
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    await Transcription.create({
      audioUrl: "https://example.com/recent1.mp3",
      transcription: "Recent transcription 1",
      createdAt: twentyDaysAgo,
    });

    await Transcription.create({
      audioUrl: "https://example.com/recent2.mp3",
      transcription: "Recent transcription 2",
      createdAt: new Date(),
    });

    const response = await request(app).get(endpoint).expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeInstanceOf(Array);
    expect(response.body.data.length).toBeGreaterThanOrEqual(2);
    expect(response.body.data[0]).toHaveProperty("_id");
    expect(response.body.data[0]).toHaveProperty("audioUrl");
    expect(response.body.data[0]).toHaveProperty("transcription");
  });

  it("should filter transcriptions by days parameter", async () => {
    const now = new Date();
    const fiveDaysAgo = new Date(now);
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
    const fortyDaysAgo = new Date(now);
    fortyDaysAgo.setDate(fortyDaysAgo.getDate() - 40);

    await Transcription.create({
      audioUrl: "https://example.com/recent.mp3",
      transcription: "Recent",
      createdAt: fiveDaysAgo,
    });

    await Transcription.create({
      audioUrl: "https://example.com/old.mp3",
      transcription: "Old",
      createdAt: fortyDaysAgo,
    });

    const response = await request(app)
      .get(endpoint)
      .query({ days: 10 })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.length).toBeGreaterThanOrEqual(1);
    const hasRecent = response.body.data.some(
      (t: any) => t.transcription === "Recent"
    );
    expect(hasRecent).toBe(true);
  });

  it("should return empty array when no transcriptions in date range", async () => {
    await Transcription.deleteMany({});

    const response = await request(app).get(endpoint).expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual([]);
  });

  it("should return 400 for invalid days parameter", async () => {
    const response = await request(app)
      .get(endpoint)
      .query({ days: -1 })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it("should return 400 for days exceeding maximum", async () => {
    const response = await request(app)
      .get(endpoint)
      .query({ days: 500 })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it("should sort transcriptions by createdAt descending", async () => {
    const now = new Date();
    const oneDayAgo = new Date(now);
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    const twoDaysAgo = new Date(now);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    await Transcription.create({
      audioUrl: "https://example.com/oldest.mp3",
      transcription: "Oldest",
      createdAt: twoDaysAgo,
    });

    await Transcription.create({
      audioUrl: "https://example.com/newest.mp3",
      transcription: "Newest",
      createdAt: now,
    });

    await Transcription.create({
      audioUrl: "https://example.com/middle.mp3",
      transcription: "Middle",
      createdAt: oneDayAgo,
    });

    const response = await request(app).get(endpoint).expect(200);

    expect(response.body.data.length).toBeGreaterThanOrEqual(3);
    const newestIndex = response.body.data.findIndex(
      (t: any) => t.transcription === "Newest"
    );
    const oldestIndex = response.body.data.findIndex(
      (t: any) => t.transcription === "Oldest"
    );
    expect(newestIndex).toBeLessThan(oldestIndex);
  });
});

describe("POST /api/v1/transcription/azure-transcription", () => {
  const endpoint = `${baseEndpoint}/azure-transcription`;

  beforeAll(async () => {
    const mongoUri =
      process.env.MONGODB_TEST_URI ||
      process.env.MONGODB_URI?.replace("/voiceowl", "/voiceowl_test") ||
      "mongodb://localhost:27017/voiceowl_test";
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    await Transcription.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should create Azure transcription successfully", async () => {
    const audioUrl = "https://example.com/azure-sample.mp3";

    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl })
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty("_id");
    expect(typeof response.body.data._id).toBe("string");

    const transcription = await Transcription.findById(
      response.body.data._id
    );
    expect(transcription).toBeTruthy();
    expect(transcription?.audioUrl).toBe(audioUrl);
    expect(transcription?.source).toBe("azure");
    expect(transcription?.transcription).toBeDefined();
  });

  it("should create Azure transcription with custom language", async () => {
    const audioUrl = "https://example.com/french-sample.mp3";

    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl, language: "fr-FR" })
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty("_id");

    const transcription = await Transcription.findById(
      response.body.data._id
    );
    expect(transcription?.source).toBe("azure");
  });

  it("should use default language when not provided", async () => {
    const audioUrl = "https://example.com/default-sample.mp3";

    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl })
      .expect(201);

    expect(response.body.success).toBe(true);
    const transcription = await Transcription.findById(
      response.body.data._id
    );
    expect(transcription?.source).toBe("azure");
  });

  it("should return 400 if audioUrl is missing", async () => {
    const response = await request(app).post(endpoint).send({}).expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain("audioUrl");
  });

  it("should return 400 if audioUrl is invalid", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl: "not-a-url" })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it("should return 400 for invalid language format", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl: "https://example.com/test.mp3", language: "invalid" })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it("should save transcription with azure source in MongoDB", async () => {
    const audioUrl = "https://example.com/azure-test.mp3";

    const response = await request(app)
      .post(endpoint)
      .send({ audioUrl })
      .expect(201);

    const transcription = await Transcription.findById(
      response.body.data._id
    );
    expect(transcription?.source).toBe("azure");
    expect(transcription?.audioUrl).toBe(audioUrl);
    expect(transcription?.createdAt).toBeInstanceOf(Date);
  });
});
