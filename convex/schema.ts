import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        email: v.string(),
        name: v.string(),
        password: v.string(), // In a real app, use an auth provider. Storing here for "custom" auth as requested.
        role: v.union(v.literal("admin"), v.literal("editor"), v.literal("lector")),
        createdAt: v.string(),
        lastLogin: v.string(),
    }).index("by_email", ["email"]),

    articles: defineTable({
        title: v.string(),
        section: v.string(), // politica, economia, etc.
        imageUrl: v.string(),
        description: v.string(),
        content: v.string(),
        author: v.string(),
        date: v.string(), // ISO string
        readTime: v.number(),
        featured: v.boolean(),
        publishDate: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
        views: v.optional(v.number()),
    })
        .index("by_section", ["section"])
        .index("by_date", ["date"]),

    comments: defineTable({
        articleId: v.id("articles"),
        author: v.string(),
        email: v.string(),
        content: v.string(),
        date: v.string(),
        status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    }).index("by_article", ["articleId"]),

    settings: defineTable({
        siteName: v.string(),
        siteDescription: v.string(),
        contactEmail: v.string(),
        primaryColor: v.string(),
        secondaryColor: v.string(),
        // Social URLs
        facebookUrl: v.optional(v.string()),
        twitterUrl: v.optional(v.string()),
        instagramUrl: v.optional(v.string()),
        youtubeUrl: v.optional(v.string()),
        // Features
        enableComments: v.boolean(),
        moderateComments: v.boolean(),
        enableNewsletter: v.boolean(),
        articlesPerPage: v.optional(v.number()),
        googleAnalyticsId: v.optional(v.string()),
    }),

    academic_volumes: defineTable({
        title: v.string(),
        volumeNumber: v.number(),
        year: v.number(),
        description: v.string(),
        editorial: v.optional(v.string()),
        pdfUrl: v.optional(v.string()),
        coverImage: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
        isPublished: v.boolean(),
    }).index("by_year", ["year"]),

    academic_articles: defineTable({
        volumeId: v.id("academic_volumes"),
        title: v.string(),
        author: v.string(),
        abstract: v.string(),
        pdfUrl: v.optional(v.string()),
        storageId: v.optional(v.id("_storage")),
        pageRange: v.optional(v.string()),
    }).index("by_volume", ["volumeId"]),

    activity_logs: defineTable({
        action: v.string(),
        details: v.string(),
        userId: v.optional(v.string()), // Can be system or user
        timestamp: v.string(),
    }).index("by_timestamp", ["timestamp"]),
});
