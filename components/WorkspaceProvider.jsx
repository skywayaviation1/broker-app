"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const WorkspaceContext = createContext(null);

const emptyWorkspace = {
  mode: "live",
  tenant: { id: "", name: "BrokerSuite", slug: "", inboundAddress: "" },
  brokers: [],
  customers: [],
  contacts: [],
  trips: [],
  messages: [],
  quotes: [],
  proposals: [],
  contracts: [],
  payments: [],
  bookings: [],
  supplierRfqs: [],
  automationRules: [],
  integrations: [],
  mailboxes: [],
  auditEvents: [],
  counts: { trips: 0, messages: 0, customers: 0, quotes: 0, bookings: 0, openPipeline: 0 },
};

async function fetchWorkspace() {
  const response = await fetch("/api/workspace", { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load workspace");
  return response.json();
}

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(emptyWorkspace);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setError(null);
    const data = await fetchWorkspace();
    setWorkspace(data);
    setLoading(false);
    return data;
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchWorkspace()
      .then((data) => {
        if (cancelled) return;
        setWorkspace(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Failed to load workspace");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      ...workspace,
      loading,
      error,
      refresh,
      getBroker: (id) => workspace.brokers.find((broker) => broker.id === id) || null,
      getCustomer: (id) => workspace.customers.find((customer) => customer.id === id) || null,
      getContact: (id) => workspace.contacts.find((contact) => contact.id === id) || null,
      getTrip: (id) => workspace.trips.find((trip) => trip.id === id) || null,
      getQuote: (id) => workspace.quotes.find((quote) => quote.id === id) || null,
      getQuotesForTrip: (tripId) => workspace.quotes.filter((quote) => quote.tripId === tripId),
    }),
    [workspace, loading, error, refresh]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
}
