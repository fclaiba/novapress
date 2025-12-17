import React from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatsCard } from '../../components/admin/StatsCard';
import {
  FileText,
  Users,
  Eye,
  TrendingUp,
  Calendar,
  Activity,
  MessageCircle,
  BarChart3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAdmin } from '../../contexts/AdminContext';
import { ProtectedRoute } from '../../components/admin/ProtectedRoute';

const AdminDashboardContent: React.FC = () => {
  const { articles, analytics, users, comments, activityLog, currentUser } = useAdmin();

  const recentArticles = [...articles]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const pendingComments = comments.filter(c => c.status === 'pending').length;

  const recentActivity = activityLog.slice(0, 5);

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: 800, marginBottom: '8px' }}>
            Dashboard
          </h1>
          <p className="text-gray-600" style={{ fontSize: '16px' }}>
            Bienvenido/a {currentUser?.name} - {currentUser?.role.toUpperCase()}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <StatsCard
            icon={FileText}
            label="Total de Artículos"
            value={analytics.totalArticles}
            trend="+12%"
            trendUp={true}
            color="var(--color-brand-primary)"
          />
          <StatsCard
            icon={Eye}
            label="Vistas del Mes"
            value={analytics.viewsThisMonth.toLocaleString()}
            trend="+8.2%"
            trendUp={true}
            color="#F4A261"
          />
          <StatsCard
            icon={Users}
            label="Usuarios Total"
            value={users.length}
            color="var(--color-brand-secondary)"
          />
          <StatsCard
            icon={MessageCircle}
            label="Comentarios Pendientes"
            value={pendingComments}
            color="#E76F51"
            alert={pendingComments > 0}
          />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-8">
          <StatsCard
            icon={Calendar}
            label="Publicados Hoy"
            value={analytics.publishedToday}
            color="#2A9D8F"
          />
          <StatsCard
            icon={TrendingUp}
            label="Vistas de Hoy"
            value={analytics.viewsToday.toLocaleString()}
            color="#264653"
          />
          <StatsCard
            icon={Activity}
            label="Actividad Reciente"
            value={activityLog.length}
            color="#6B7280"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Articles */}
        </div>
      </motion.div>
    </AdminLayout>
  );
};

export const AdminDashboard = () => (
  <ProtectedRoute>
    <AdminDashboardContent />
  </ProtectedRoute>
);
