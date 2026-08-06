export const permissions = {
  admin: ["*"],
  manager: ["message:company", "trip:*", "customer:*", "quote:*", "proposal:*", "finance:read", "team:manage"],
  broker: ["message:assigned", "message:team", "trip:assigned", "customer:assigned", "quote:*", "proposal:*"],
  operations: ["message:trip", "trip:booked", "passenger:*", "vendor:*", "flight:*"],
  finance: ["message:finance", "trip:financial", "payment:*", "invoice:*", "commission:*"],
  viewer: ["dashboard:read"],
};

export function can(role, permission) {
  const grants = permissions[role] ?? [];
  return grants.some((grant) => {
    if (grant === "*") return true;
    if (grant === permission) return true;
    if (grant.endsWith(":*")) return permission.startsWith(grant.slice(0, -1));
    return false;
  });
}

export function canReadMessage({ user, message, trip }) {
  if (!user || user.tenantId !== message.tenantId) return false;
  if (user.role === "admin") return true;
  if (message.visibility === "private") return message.connectedUserId === user.id;
  if (message.visibility === "restricted") {
    return message.allowedUserIds?.includes(user.id) || ["manager", "finance"].includes(user.role);
  }
  if (message.visibility === "metadata_only") return false;
  if (message.visibility === "company_shared") return true;
  if (message.visibility === "team_shared") return user.team && user.team === message.team;
  if (message.visibility === "trip_shared") {
    return trip?.assignedUserIds?.includes(user.id) || trip?.assignedBrokerId === user.id;
  }
  return false;
}

export function redactMessageForMetadata(message) {
  return {
    id: message.id,
    tenantId: message.tenantId,
    fromName: "Restricted",
    fromEmail: null,
    subject: "Restricted communication",
    body: null,
    receivedAt: message.receivedAt,
    classification: message.classification,
    tripId: message.tripId,
    visibility: "metadata_only",
  };
}
