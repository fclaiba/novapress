import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Login function (Simple password check for now)
export const login = mutation({
    args: { email: v.string(), password: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", args.email))
            .first();

        if (!user || user.password !== args.password) {
            return null;
        }

        // Update last login
        await ctx.db.patch(user._id, { lastLogin: new Date().toISOString() });

        return user;
    },
});

// Create user (Admin only ideally, but public for now for seeding/setup)
export const createUser = mutation({
    args: {
        email: v.string(),
        name: v.string(),
        password: v.string(),
        role: v.union(v.literal("admin"), v.literal("editor"), v.literal("lector")),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", args.email))
            .first();

        if (existing) throw new Error("User already exists");

        const userId = await ctx.db.insert("users", {
            ...args,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
        });

        return userId;
    },
});

// Get all users (Admin)
export const getAll = query({
    handler: async (ctx) => {
        return await ctx.db.query("users").collect();
    },
});

// Update user
export const update = mutation({
    args: {
        id: v.id("users"),
        name: v.optional(v.string()),
        role: v.optional(v.union(v.literal("admin"), v.literal("editor"), v.literal("lector"))),
        password: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
    },
});

// Delete user
export const remove = mutation({
    args: { id: v.id("users") },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.id);
    },
});
