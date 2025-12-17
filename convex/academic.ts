import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// --- Volumes ---

export const getVolumes = query({
    handler: async (ctx) => {
        return await ctx.db.query("academic_volumes").order("desc").collect();
    },
});

export const getPublicVolumesWithArticles = query({
    handler: async (ctx) => {
        const volumes = await ctx.db.query("academic_volumes").order("desc").collect();
        const publishedVolumes = volumes.filter(v => v.isPublished);

        const volumesWithArticles = await Promise.all(publishedVolumes.map(async (vol) => {
            const articles = await ctx.db
                .query("academic_articles")
                .withIndex("by_volume", q => q.eq("volumeId", vol._id))
                .collect();
            return { ...vol, articles };
        }));

        return volumesWithArticles;
    },
});

export const getVolumeById = query({
    args: { id: v.id("academic_volumes") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const createVolume = mutation({
    args: {
        title: v.string(),
        volumeNumber: v.number(),
        year: v.number(),
        description: v.string(),
        editorial: v.optional(v.string()),
        pdfUrl: v.optional(v.string()),
        coverImage: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
        isPublished: v.boolean(),
    },
    handler: async (ctx, args) => {
        let coverImage = args.coverImage;
        if (args.storageId) {
            coverImage = (await ctx.storage.getUrl(args.storageId)) || "";
        }
        const volumeId = await ctx.db.insert("academic_volumes", { ...args, coverImage });

        await ctx.db.insert("activity_logs", {
            action: "academic_volume_create",
            details: `Created volume: ${args.title}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });

        return volumeId;
    },
});

export const updateVolume = mutation({
    args: {
        id: v.id("academic_volumes"),
        title: v.optional(v.string()),
        volumeNumber: v.optional(v.number()),
        year: v.optional(v.number()),
        description: v.optional(v.string()),
        editorial: v.optional(v.string()),
        pdfUrl: v.optional(v.string()),
        coverImage: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
        isPublished: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        let finalUpdates = { ...updates };
        if (updates.storageId) {
            finalUpdates.coverImage = (await ctx.storage.getUrl(updates.storageId)) || "";
        }
        await ctx.db.patch(id, finalUpdates);

        await ctx.db.insert("activity_logs", {
            action: "academic_volume_update",
            details: `Updated volume: ${id}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });
    },
});

export const deleteVolume = mutation({
    args: { id: v.id("academic_volumes") },
    handler: async (ctx, args) => {
        const articles = await ctx.db
            .query("academic_articles")
            .withIndex("by_volume", q => q.eq("volumeId", args.id))
            .collect();

        for (const article of articles) {
            await ctx.db.delete(article._id);
        }
        await ctx.db.delete(args.id);

        await ctx.db.insert("activity_logs", {
            action: "academic_volume_delete",
            details: `Deleted volume: ${args.id}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });
    },
});

// --- Articles ---

export const getArticlesByVolume = query({
    args: { volumeId: v.id("academic_volumes") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("academic_articles")
            .withIndex("by_volume", q => q.eq("volumeId", args.volumeId))
            .collect();
    },
});

export const createArticle = mutation({
    args: {
        volumeId: v.id("academic_volumes"),
        title: v.string(),
        author: v.string(),
        abstract: v.string(),
        pdfUrl: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
        pageRange: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        let pdfUrl = args.pdfUrl;
        if (args.storageId) {
            pdfUrl = (await ctx.storage.getUrl(args.storageId)) || "";
        }
        const articleId = await ctx.db.insert("academic_articles", { ...args, pdfUrl });

        await ctx.db.insert("activity_logs", {
            action: "academic_article_create",
            details: `Created academic article: ${args.title}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });

        return articleId;
    },
});

export const deleteArticle = mutation({
    args: { id: v.id("academic_articles") },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.id);

        await ctx.db.insert("activity_logs", {
            action: "academic_article_delete",
            details: `Deleted academic article: ${args.id}`,
            timestamp: new Date().toISOString(),
            userId: "admin",
        });
    },
});
