import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { buildPositions } from "../original-code.ts";

describe("buildPositions", () => {
    it("should calculate the correct initial average price", () => {
        const fills = [
            {
                id: "fill-1",
                symbol: "NIFTY 29DEC 24000 CE",
                side: "BUY" as const,
                lots: 1,
                price: 100,
                time: "2026-12-08T09:20:00",
            },
        ];

        const positions = buildPositions(fills);
        const position = positions.get("NIFTY 29DEC 24000 CE");

        assert.ok(position);
        assert.equal(position.qty, 75);
        assert.equal(position.avgPrice, 100);
        assert.equal(position.realised, 0);
    });
});