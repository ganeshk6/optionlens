import { calculateTimeToExpiry } from "../../src/pricing-engine/black-scholes/timeToExpiry.js";

describe("Time To Expiry", () => {
    it("should calculate remaining time until 3:30 PM IST", () => {
        const snapshotAt = new Date("2026-12-30T09:30:00+05:30");
        const expiry = new Date("2026-12-31T00:00:00.000Z");

        const result = calculateTimeToExpiry(snapshotAt, expiry);

        // 30 hours remaining = 30 / (365 * 24)
        expect(result).toBeCloseTo(30 / (365 * 24), 10);
    });

    it("should reject snapshot taken after expiry time", () => {
        const snapshotAt = new Date("2026-12-31T16:00:00+05:30");
        const expiry = new Date("2026-12-31T00:00:00.000Z");

        expect(() =>
            calculateTimeToExpiry(snapshotAt, expiry)
        ).toThrow("Option chain snapshot is at or after expiry");
    });

    it("should reject invalid dates", () => {
        expect(() =>
            calculateTimeToExpiry(new Date("invalid"), new Date("2026-12-31"))
        ).toThrow("Invalid snapshot or expiry date");
    });
});