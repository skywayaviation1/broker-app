/**
 * Pure helpers for intake matching — Phase 1 scaffolding.
 * Real connectors will call these after AI extraction.
 */

/**
 * Match customer from email metadata.
 */
export function matchCustomer({ fromEmail, fromName, contacts, customers }) {
  const email = (fromEmail || "").toLowerCase();
  const domain = email.split("@")[1] || "";

  const byEmail = contacts.find((c) => c.email.toLowerCase() === email);
  if (byEmail) {
    return {
      accountId: byEmail.accountId,
      contactId: byEmail.id,
      matchReason: "exact_email",
      confidence: 0.99,
    };
  }

  if (domain && !["gmail.com", "yahoo.com", "outlook.com", "hotmail.com"].includes(domain)) {
    const byDomain = customers.find((c) => c.domain === domain);
    if (byDomain) {
      return {
        accountId: byDomain.id,
        contactId: null,
        matchReason: "company_domain",
        confidence: 0.82,
      };
    }
  }

  const name = (fromName || "").toLowerCase();
  const byAlias = customers.find(
    (c) =>
      c.name.toLowerCase() === name ||
      c.aliases.some((a) => a.toLowerCase() === name)
  );
  if (byAlias) {
    return {
      accountId: byAlias.id,
      contactId: null,
      matchReason: "name_or_alias",
      confidence: 0.7,
    };
  }

  return { accountId: null, contactId: null, matchReason: "no_match", confidence: 0 };
}

/**
 * Detect duplicate open trips for same customer/route/dates.
 */
export function findDuplicateTrips(candidate, existingTrips) {
  const candLeg = candidate.legs?.[0];
  if (!candLeg) return [];

  return existingTrips.filter((t) => {
    if (!["draft", "open", "sourcing", "proposal_sent"].includes(t.status)) return false;
    if (t.accountId !== candidate.accountId) return false;
    const leg = t.legs?.[0];
    if (!leg) return false;
    const sameRoute =
      leg.origin.resolvedAirport === candLeg.origin.resolvedAirport &&
      leg.destination.resolvedAirport === candLeg.destination.resolvedAirport;
    const sameDate = leg.departureDate === candLeg.departureDate;
    return sameRoute && sameDate;
  });
}

/**
 * Assign broker using simple Phase-1 rules.
 */
export function assignBroker({ account, brokers, leadSource, afterHours }) {
  if (account?.ownerBrokerId) {
    return { brokerId: account.ownerBrokerId, rule: "existing_account_owner" };
  }

  if (account?.annualSpend > 1000000) {
    const senior = brokers.find((b) => b.specialties.includes("vip"));
    if (senior) return { brokerId: senior.id, rule: "vip_annual_spend" };
  }

  if (afterHours) {
    const onCall = brokers.find((b) => b.onCall);
    if (onCall) return { brokerId: onCall.id, rule: "after_hours_on_call" };
  }

  if (leadSource === "group" || leadSource === "international") {
    const desk = brokers.find((b) => b.team === "Group Desk");
    if (desk) return { brokerId: desk.id, rule: "group_charter_desk" };
  }

  const naples = brokers.find((b) => b.team === "Naples Sales");
  if (naples) return { brokerId: naples.id, rule: "territory_florida" };

  return { brokerId: brokers[0]?.id ?? null, rule: "fallback" };
}

/**
 * Compare quote versions and surface margin impact.
 */
export function quoteRevisionImpact(quote, retailPrice) {
  if (quote.versions.length < 2) return null;
  const prev = quote.versions[quote.versions.length - 2];
  const curr = quote.versions[quote.versions.length - 1];
  const prevMargin = retailPrice - prev.operatorCost;
  const currMargin = retailPrice - curr.operatorCost;
  return {
    previousCost: prev.operatorCost,
    currentCost: curr.operatorCost,
    previousMargin: prevMargin,
    currentMargin: currMargin,
    marginDelta: currMargin - prevMargin,
    costDelta: curr.operatorCost - prev.operatorCost,
  };
}
