import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all articles (Admin view)
export const getAll = query({
    handler: async (ctx) => {
        return await ctx.db.query("articles").order("desc").collect();
    },
});

// Get public articles (Published only)
export const getPublic = query({
    args: {
        section: v.optional(v.string()),
        limit: v.optional(v.number())
    },
    handler: async (ctx, args) => {
        let q = ctx.db.query("articles");

        if (args.section) {
            // @ts-ignore
            q = q.withIndex("by_section", (q) => q.eq("section", args.section!));
        }

        // Filter by publishDate if present (simple check, ideally use index or scheduled jobs)
        // For now, we return all and let frontend filter or assume admin manages 'publishDate' correctly.
        // However, we can do a basic filter here if we trust the date string format.

        const articles = await q.order("desc").collect();

        const now = new Date().toISOString();
        const publishedArticles = articles.filter(a => {
            return !a.publishDate || a.publishDate <= now;
        });

        if (args.limit) {
            return publishedArticles.slice(0, args.limit);
        }
        return publishedArticles;
    },
});

// Get single article by ID
export const getById = query({
    args: { id: v.id("articles") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

// Generate upload URL
export const generateUploadUrl = mutation(async (ctx) => {
    return await ctx.storage.generateUploadUrl();
});

// Create article
export const create = mutation({
    args: {
        title: v.string(),
        section: v.string(),
        imageUrl: v.string(),
        description: v.string(),
        content: v.string(),
        author: v.string(),
        readTime: v.number(),
        featured: v.boolean(),
        publishDate: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
    },
    handler: async (ctx, args) => {
        let imageUrl = args.imageUrl;
        if (args.storageId) {
            imageUrl = (await ctx.storage.getUrl(args.storageId)) || "";
        }
        const articleId = await ctx.db.insert("articles", {
            ...args,
            imageUrl,
            date: new Date().toISOString(),
            views: 0,
        });

        await ctx.db.insert("activity_logs", {
            action: "article_create",
            details: `Created article: ${args.title}`,
            timestamp: new Date().toISOString(),
            userId: "admin", // TODO: Get real user ID
        });

        return articleId;
    },
});

// Update article
export const update = mutation({
    args: {
        id: v.id("articles"),
        title: v.optional(v.string()),
        section: v.optional(v.string()),
        imageUrl: v.optional(v.string()),
        description: v.optional(v.string()),
        content: v.optional(v.string()),
        author: v.optional(v.string()),
        readTime: v.optional(v.number()),
        featured: v.optional(v.boolean()),
        publishDate: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        let finalUpdates = { ...updates };

        if (updates.storageId) {
            finalUpdates.imageUrl = (await ctx.storage.getUrl(updates.storageId)) || "";
        }

        await ctx.db.patch(id, finalUpdates);

        await ctx.db.insert("activity_logs", {
            action: "article_update",
            details: `Updated article: ${id}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });
    },
});

// Delete article
export const remove = mutation({
    args: { id: v.id("articles") },
    handler: async (ctx, args) => {
        const article = await ctx.db.get(args.id);
        if (article && article.storageId) {
            await ctx.storage.delete(article.storageId);
        }
        await ctx.db.delete(args.id);

        await ctx.db.insert("activity_logs", {
            action: "article_delete",
            details: `Deleted article: ${args.id}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });
    },
});
