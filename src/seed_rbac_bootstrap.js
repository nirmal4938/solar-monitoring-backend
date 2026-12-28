// seed_rbac_enterprise.js

import mongoose from "mongoose";

import Organization from "./models/Organization.js";
import User from "./models/User.js";
import Role from "./models/Role.js";
import Permission from "./models/Permission.js";
import RolePermission from "./models/RolePermission.js";
import UserRole from "./models/UserRole.js";

const MONGO_URI =
  "mongodb+srv://nirmal_mongo_db:lIVAxqEqVue786eP@lms.hgumitz.mongodb.net/solar-db?retryWrites=true&w=majority";

/* =====================================================
   1️⃣ GLOBAL PERMISSION MASTER
===================================================== */

const PERMISSIONS = [
  /* DASHBOARD */
  ["DASHBOARD", "VIEW"],

  /* ENERGY */
  ["GENERATION", "VIEW"],
  ["CONSUMPTION", "VIEW"],
  ["GRID", "VIEW"],

  /* PLANTS */
  ["PLANT", "VIEW"],
  ["PLANT", "CREATE"],
  ["PLANT", "EDIT"],
  ["PLANT", "DELETE"],
  ["PLANT", "CONFIGURE"],
  ["PLANT", "DESIGN"],

  /* INVERTERS */
  ["INVERTER", "VIEW"],
  ["INVERTER", "CREATE"],
  ["INVERTER", "EDIT"],
  ["INVERTER", "DELETE"],
  ["INVERTER", "MAINTAIN"],
  ["INVERTER", "VIEW_LOGS"],
  ["INVERTER", "VIEW_AI"],

  /* BATTERIES */
  ["BATTERY", "VIEW"],
  ["BATTERY", "CREATE"],
  ["BATTERY", "EDIT"],
  ["BATTERY", "DELETE"],
  ["BATTERY", "CONTROL"],
  ["BATTERY", "VIEW_LOGS"],
  ["BATTERY", "VIEW_AI"],
  ["BATTERY", "MAINTAIN"],

  /* FINANCIAL */
  ["TARIFF", "VIEW"],
  ["TARIFF", "EDIT"],

  ["BILLING", "VIEW"],
  ["BILLING", "EXPORT"],

  /* ALERTS */
  ["ALERT", "VIEW"],
  ["ALERT", "ACKNOWLEDGE"],
  ["ALERT", "MANAGE_RULES"],

  /* USERS */
  ["USER", "VIEW"],
  ["USER", "CREATE"],
  ["USER", "EDIT"],
  ["USER", "DELETE"],

  /* ROLES */
  ["ROLE", "VIEW"],
  ["ROLE", "CREATE"],
  ["ROLE", "EDIT"],
  ["ROLE", "DELETE"],

  /* ESG */
  ["ESG", "VIEW"],
  ["ESG", "EXPORT"],

  /* AI */
  ["AI", "VIEW"],

  /* AUDIT */
  ["AUDIT", "VIEW"],
];

async function seedGlobalPermissions() {
  for (const [resource, action] of PERMISSIONS) {
    await Permission.updateOne(
      { resource, action },
      { resource, action },
      { upsert: true },
    );
  }

  console.log("✅ Global permissions seeded");
}

/* =====================================================
   2️⃣ ORGANIZATION ROLES
===================================================== */

async function seedOrgRoles(orgId) {
  const roles = [
    {
      name: "SUPER_ADMIN",
      description: "Full platform access",
      is_system_role: true,
    },
    {
      name: "ENERGY_MANAGER",
      description: "Energy & plant operations",
      is_system_role: true,
    },
    {
      name: "ESG_AUDITOR",
      description: "Carbon reporting and ESG analytics",
      is_system_role: true,
    },
  ];

  const created = [];

  for (const role of roles) {
    const r = await Role.findOneAndUpdate(
      { organization_id: orgId, name: role.name },
      { ...role, organization_id: orgId },
      { upsert: true, new: true },
    );

    created.push(r);
  }

  console.log("✅ Org roles seeded");

  return created;
}

/* =====================================================
   3️⃣ ROLE PERMISSION MAPPING
===================================================== */

async function mapRolePermissions(orgId) {
  const roles = await Role.find({ organization_id: orgId });
  const permissions = await Permission.find();

  const get = (r, a) =>
    permissions.find((p) => p.resource === r && p.action === a);

  for (const role of roles) {
    let allowed = [];

    /* SUPER ADMIN */
    if (role.name === "SUPER_ADMIN") {
      allowed = permissions;
    }

    /* ENERGY MANAGER */
    if (role.name === "ENERGY_MANAGER") {
      allowed = [
        /* dashboard */
        get("DASHBOARD", "VIEW"),

        /* energy */
        get("GENERATION", "VIEW"),
        get("CONSUMPTION", "VIEW"),
        get("GRID", "VIEW"),

        /* plants */
        get("PLANT", "VIEW"),
        get("PLANT", "EDIT"),
        get("PLANT", "CONFIGURE"),

        /* infrastructure */
        get("INVERTER", "VIEW"),
        get("INVERTER", "MAINTAIN"),
        get("INVERTER", "VIEW_LOGS"),

        get("BATTERY", "VIEW"),
        get("BATTERY", "CONTROL"),
        get("BATTERY", "VIEW_LOGS"),

        /* alerts */
        get("ALERT", "VIEW"),
        get("ALERT", "ACKNOWLEDGE"),

        /* finance */
        get("BILLING", "VIEW"),
        get("TARIFF", "VIEW"),

        /* AI */
        get("AI", "VIEW"),
      ];
    }

    /* ESG AUDITOR */
    if (role.name === "ESG_AUDITOR") {
      allowed = [
        get("DASHBOARD", "VIEW"),

        get("GENERATION", "VIEW"),
        get("CONSUMPTION", "VIEW"),

        get("PLANT", "VIEW"),

        get("BILLING", "VIEW"),

        get("ESG", "VIEW"),
        get("ESG", "EXPORT"),

        get("AI", "VIEW"),
      ];
    }

    for (const perm of allowed) {
      if (!perm) continue;

      await RolePermission.updateOne(
        { role_id: role._id, permission_id: perm._id },
        { role_id: role._id, permission_id: perm._id },
        { upsert: true },
      );
    }
  }

  console.log("✅ Role permissions mapped");
}

/* =====================================================
   4️⃣ ASSIGN SUPER ADMIN
===================================================== */

async function assignSuperAdmin(userId, orgId) {
  const role = await Role.findOne({
    organization_id: orgId,
    name: "SUPER_ADMIN",
  });

  await UserRole.updateOne(
    { user_id: userId, role_id: role._id },
    { user_id: userId, role_id: role._id },
    { upsert: true },
  );

  console.log("✅ Super admin assigned");
}

/* =====================================================
   🚀 BOOTSTRAP
===================================================== */

async function bootstrapRBAC() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("🔌 Mongo connected");

    await seedGlobalPermissions();

    const org = await Organization.findOne();
    if (!org) throw new Error("No organization found");

    await seedOrgRoles(org._id);

    await mapRolePermissions(org._id);

    const adminUser = await User.findOne({
      email: "admin@solardemo.com",
    });

    if (!adminUser) throw new Error("Admin user not found");

    await assignSuperAdmin(adminUser._id, org._id);
    console.log("🎉 RBAC Bootstrap Completed");

    process.exit(0);
  } catch (err) {
    console.error("❌ RBAC Bootstrap Failed", err);
    process.exit(1);
  }
}

bootstrapRBAC();
