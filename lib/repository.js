import { customers, contacts, trips, messages, quotes } from "./seed";

const root = globalThis;

if (!root.__brokerSuiteStore) {
  root.__brokerSuiteStore = {
    customers: structuredClone(customers),
    contacts: structuredClone(contacts),
    trips: structuredClone(trips),
    messages: structuredClone(messages),
    quotes: structuredClone(quotes),
    idempotency: new Map(),
    audit: [],
  };
}

const store = root.__brokerSuiteStore;

export function list(entity, tenantId = "tenant_skyway") {
  if (!(entity in store) || !Array.isArray(store[entity])) throw new Error(`Unknown entity: ${entity}`);
  // Seed records belong to the Skyway tenant; persisted records include tenantId.
  return store[entity].filter((record) => !record.tenantId || record.tenantId === tenantId);
}

export function get(entity, id, tenantId = "tenant_skyway") {
  return list(entity, tenantId).find((record) => record.id === id) ?? null;
}

export function insert(entity, record) {
  if (!(entity in store) || !Array.isArray(store[entity])) throw new Error(`Unknown entity: ${entity}`);
  store[entity].push(record);
  audit("system", `insert:${entity}`, record.id, record.tenantId);
  return record;
}

export function update(entity, id, patch, tenantId = "tenant_skyway") {
  const index = store[entity].findIndex((record) => record.id === id && (!record.tenantId || record.tenantId === tenantId));
  if (index < 0) return null;
  store[entity][index] = { ...store[entity][index], ...patch, updatedAt: new Date().toISOString() };
  audit("system", `update:${entity}`, id, tenantId);
  return store[entity][index];
}

export function rememberIdempotency(key, result) {
  store.idempotency.set(key, result);
}

export function idempotentResult(key) {
  return store.idempotency.get(key) ?? null;
}

export function audit(actor, action, subject, tenantId, detail = null) {
  store.audit.push({
    id: crypto.randomUUID(),
    tenantId,
    actor,
    action,
    subject,
    detail,
    at: new Date().toISOString(),
  });
}

export function auditLog(tenantId = "tenant_skyway") {
  return store.audit.filter((event) => event.tenantId === tenantId);
}

export function nextDisplayId() {
  const max = store.trips.reduce((value, trip) => Math.max(value, Number(trip.displayId) || 0), 18492);
  return String(max + 1);
}

export function resetForTests() {
  store.customers = structuredClone(customers);
  store.contacts = structuredClone(contacts);
  store.trips = structuredClone(trips);
  store.messages = structuredClone(messages);
  store.quotes = structuredClone(quotes);
  store.idempotency.clear();
  store.audit = [];
}

export const repositoryMode = "in-memory-adapter";
