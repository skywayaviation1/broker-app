import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  matchCustomer,
  findDuplicateTrips,
  assignBroker,
  quoteRevisionImpact,
} from "./intake.mjs";

const customers = [
  {
    id: "cus_harper",
    name: "John Harper",
    domain: "harpercapital.com",
    ownerBrokerId: "brk_jake",
    annualSpend: 1240000,
    aliases: ["J. Harper"],
  },
];

const contacts = [
  {
    id: "con_harper",
    accountId: "cus_harper",
    email: "john@harpercapital.com",
    name: "John Harper",
  },
];

const brokers = [
  {
    id: "brk_jake",
    name: "Jake",
    team: "Naples Sales",
    specialties: ["vip"],
    onCall: true,
  },
  {
    id: "brk_marcus",
    name: "Marcus",
    team: "Group Desk",
    specialties: ["group"],
    onCall: false,
  },
];

describe("matchCustomer", () => {
  it("matches exact email", () => {
    const r = matchCustomer({
      fromEmail: "john@harpercapital.com",
      fromName: "John",
      contacts,
      customers,
    });
    assert.equal(r.accountId, "cus_harper");
    assert.equal(r.matchReason, "exact_email");
  });

  it("matches company domain", () => {
    const r = matchCustomer({
      fromEmail: "amanda.cole@harpercapital.com",
      fromName: "Amanda",
      contacts,
      customers,
    });
    assert.equal(r.accountId, "cus_harper");
    assert.equal(r.matchReason, "company_domain");
  });
});

describe("findDuplicateTrips", () => {
  it("flags same customer route and date", () => {
    const existing = [
      {
        id: "t1",
        status: "sourcing",
        accountId: "cus_harper",
        legs: [
          {
            origin: { resolvedAirport: "KAPF" },
            destination: { resolvedAirport: "KHPN" },
            departureDate: "2026-08-07",
          },
        ],
      },
    ];
    const candidate = {
      accountId: "cus_harper",
      legs: [
        {
          origin: { resolvedAirport: "KAPF" },
          destination: { resolvedAirport: "KHPN" },
          departureDate: "2026-08-07",
        },
      ],
    };
    assert.equal(findDuplicateTrips(candidate, existing).length, 1);
  });
});

describe("assignBroker", () => {
  it("prefers existing account owner", () => {
    const r = assignBroker({ account: customers[0], brokers });
    assert.equal(r.brokerId, "brk_jake");
    assert.equal(r.rule, "existing_account_owner");
  });

  it("routes group leads to group desk", () => {
    const r = assignBroker({
      account: null,
      brokers,
      leadSource: "group",
    });
    assert.equal(r.brokerId, "brk_marcus");
  });
});

describe("quoteRevisionImpact", () => {
  it("computes margin change across versions", () => {
    const impact = quoteRevisionImpact(
      {
        versions: [{ operatorCost: 31500 }, { operatorCost: 29500 }],
      },
      35500
    );
    assert.equal(impact.previousMargin, 4000);
    assert.equal(impact.currentMargin, 6000);
    assert.equal(impact.marginDelta, 2000);
  });
});
