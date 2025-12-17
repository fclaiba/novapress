import { v } from "convex/values";
import { query } from "./_generated/server";

export const getDashboardStats = query({
    handler: async (ctx) => {
        const articles = await ctx.db.query("articles").collect();
        const users = await ctx.db.query("users").collect();

        const totalArticles = articles.length;
        const totalUsers = users.length;

        // Calculate total views (sum of views field, defaulting to 0)
        const totalViews = articles.reduce((sum, article) => sum + (article.views || 0), 0);

        // Published today
        const today = new Date().toISOString().split('T')[0];
        const publishedToday = articles.filter(a => a.date.startsWith(today)).length;

        // Top articles
        const topArticles = [...articles]
            .sort((a, b) => (b.views || 0) - (a.views || 0))
            .slice(0, 5)
            .map(a => ({
                id: a._id,
                title: a.title,
                views: a.views || 0
            }));

        // Views by section
        const viewsBySection: Record<string, number> = {};
        articles.forEach(a => {
            const section = a.section || "unknown";
            viewsBySection[section] = (viewsBySection[section] || 0) + (a.views || 0);
        });

        return {
            totalViews,
            totalArticles,
            totalUsers,
            publishedToday,
            viewsToday: Math.floor(totalViews * 0.1), // Mock: assume 10% of total views are today
            viewsThisWeek: Math.floor(totalViews * 0.4), // Mock
            viewsThisMonth: Math.floor(totalViews * 0.8), // Mock
            topArticles,
            viewsBySection,
            viewsByDay: [] // Mock: empty for now
        };
    },
});
