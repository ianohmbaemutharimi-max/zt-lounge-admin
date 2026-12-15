/**
 * Route Report Script
 * Scans every route.ts under src/app/api and prints:
 * path | methods | wrapper used | manual role check (yes/no) | public (yes/no)
 */

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// Collect all route.ts files
const routeFiles = [];

async function collectRoutes(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectRoutes(fullPath);
    } else if (entry.name === "route.ts") {
      routeFiles.push(fullPath);
    }
  }
}

// Collect from both admin and non-admin api directories
await collectRoutes("src/app/api/admin");
await collectRoutes("src/app/api");

// Analysis data
const results = [];

for (const filePath of routeFiles) {
  try {
    const content = await readFile(filePath, "utf-8");
    
    // Extract path relative to project root
    const relPath = filePath.replace("src/app/", "/src/app/");
    
    // Extract HTTP methods
    const methods = content.match(/export (const|function)\s+(GET|POST|PUT|DELETE|PATCH)\s/gi) || [];
    const uniqueMethods = [...new Set(methods.map(m => m.trim().split(" ")[1] || m.trim()))];
    
    // Check for manual role checks
    const hasManualRoleCheck = /requireAdmin|requireContentAccess|requireSuperAdmin|withContentManagerAuth|withContentAccess|\.role\s*===|user\.role|session\.user\.role/.test(content);
    const manualRoleCheck = hasManualRoleCheck ? "yes" : "no";
    
    // Check for public (anon key) usage
    const isPublic = content.includes("createClient(") && content.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY") ? "yes" : "no";
    
    // Determine wrapper used
    let wrapper = "none";
    if (content.includes("withAdminAuth")) wrapper = "withAdminAuth";
    else if (content.includes("withSuperAdminAuth")) wrapper = "withSuperAdminAuth";
    else if (content.includes("withContentAccess")) wrapper = "withContentAccess";
    else if (content.includes("withContentManagerAuth")) wrapper = "withContentManagerAuth";
    else if (content.includes("withAuthGuard")) wrapper = "withAuthGuard";
    
    results.push({
      path: relPath,
      methods: uniqueMethods.join(", "),
      wrapper,
      manualRoleCheck,
      isPublic,
    });
  } catch (e) {
    results.push({
      path: filePath,
      methods: "error",
      wrapper: "error",
      manualRoleCheck: "error",
      isPublic: "error",
    });
  }
}

// Print table
console.log("=== Route Report ===");
console.log("\nPath                                                      | Methods       | Wrapper              | Manual Role Check | Public");
console.log("--------------------------|-------------|----------------------|-------------------|--------");
for (const r of results) {
  const pathTrunc = r.path.padEnd(30);
  const methodsTrunc = r.methods.padEnd(13);
  const wrapperTrunc = r.wrapper.padEnd(20);
  const manualTrunc = r.manualRoleCheck.padEnd(19);
  console.log(`${pathTrunc}| ${methodsTrunc}| ${wrapperTrunc}| ${manualTrunc}| ${r.isPublic}`);
}

console.log(`\nTotal routes: ${results.length}`);

// Counts
const wrapperCounts = {};
const manualCheckCounts = {};
const publicCounts = {};

for (const r of results) {
  wrapperCounts[r.wrapper] = (wrapperCounts[r.wrapper] || 0) + 1;
  manualCheckCounts[r.manualRoleCheck] = (manualCheckCounts[r.manualRoleCheck] || 0) + 1;
  publicCounts[r.isPublic] = (publicCounts[r.isPublic] || 0) + 1;
}

console.log("\nWrapper counts:");
for (const [w, c] of Object.entries(wrapperCounts)) {
  console.log(`  ${w}: ${c}`);
}

console.log("\nManual role check:");
for (const [mc, c] of Object.entries(manualCheckCounts)) {
  console.log(`  ${mc}: ${c}`);
}

console.log("\nPublic routes:");
for (const [pc, c] of Object.entries(publicCounts)) {
  console.log(`  ${pc}: ${c}`);
}