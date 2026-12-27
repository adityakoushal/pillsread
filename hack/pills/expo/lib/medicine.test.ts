import { describe, expect, test } from "bun:test";

import { expiryStatus, exampleCabinet, findSaltOverlaps, filterPharmacies, isShareActive, lookupMedicine, openState, PHARMACIES, sampleResult, SHARE_TTL, whatsappMessage } from "./medicine";

const now = new Date(2026, 11, 24, 21, 30);

describe("expiry status", () => {
  test("a date in the past is expired", () => expect(expiryStatus("2026-12-23", now)).toBe("expired"));
  test("today is not yet expired", () => expect(expiryStatus("2026-12-24", now)).toBe("soon"));
  test("within 60 days is expiring soon", () => expect(expiryStatus("2027-02-22", now)).toBe("soon"));
  test("beyond 60 days is safe", () => expect(expiryStatus("2027-02-23", now)).toBe("safe"));
  test("an unreadable date is unknown", () => expect(expiryStatus(null, now)).toBe("unknown"));
});

describe("duplicate salt guard", () => {
  const cabinet = exampleCabinet(now);
  test("Dolo 650 overlaps Crocin through paracetamol", () => {
    const overlaps = findSaltOverlaps(sampleResult("Dolo 650", now), cabinet);
    expect(overlaps.map((o) => o.medicine.medicine_name)).toEqual(["Crocin Advance"]);
    expect(overlaps[0].salt).toBe("Paracetamol");
  });
  test("a combination medicine overlaps on one of its salts", () => {
    expect(findSaltOverlaps(sampleResult("Combiflam", now), cabinet)).toHaveLength(1);
  });
  test("a different salt does not overlap", () => {
    expect(findSaltOverlaps(sampleResult("Azithral 500", now), cabinet)).toHaveLength(0);
  });
  test("the same medicine already saved is not a duplicate of itself", () => {
    expect(findSaltOverlaps(sampleResult("Crocin Advance", now), cabinet)).toHaveLength(0);
  });
});

test("a doctor link lasts 24 hours", () => {
  const created = now.getTime();
  expect(isShareActive(created + SHARE_TTL, created + SHARE_TTL - 1)).toBe(true);
  expect(isShareActive(created + SHARE_TTL, created + SHARE_TTL)).toBe(false);
});

describe("stores", () => {
  test("open, closing soon and closed follow the clock", () => {
    expect(openState({ open: 540, close: 1260 }, new Date(2026, 0, 1, 12, 0))).toBe("open");
    expect(openState({ open: 540, close: 1260 }, new Date(2026, 0, 1, 20, 30))).toBe("closing");
    expect(openState({ open: 540, close: 1260 }, new Date(2026, 0, 1, 21, 0))).toBe("closed");
    expect(openState({ open: 420, close: 1500 }, new Date(2026, 0, 1, 0, 30))).toBe("closing");
    expect(openState({ open: 0, close: 0 }, new Date(2026, 0, 1, 3, 0))).toBe("open");
  });
  test("distance and open-now filters", () => {
    expect(filterPharmacies(PHARMACIES, 1, false, now).map((p) => p.place_id)).toEqual(["p1", "p2"]);
    expect(filterPharmacies(PHARMACIES, 5, true, now).every((p) => openState(p.hours, now) !== "closed")).toBe(true);
  });
  test("WhatsApp message names the medicine and salt", () => {
    expect(whatsappMessage("Dolo 650", "Paracetamol 650 mg")).toBe("Hi, is Dolo 650 (Paracetamol 650 mg) available right now?");
  });
});

test("typed names are matched loosely", () => {
  expect(lookupMedicine("dolo-650", now)?.medicine_name).toBe("Dolo 650");
  expect(lookupMedicine(" Crocin ", now)?.medicine_name).toBe("Crocin Advance");
  expect(lookupMedicine("zzzz", now)).toBeNull();
});
