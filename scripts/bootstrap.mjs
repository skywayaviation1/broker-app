import { ensureBootstrap } from "../lib/bootstrap.js";

const tenant = await ensureBootstrap();
console.log(`Bootstrapped live tenant: ${tenant.name} (${tenant.slug})`);
