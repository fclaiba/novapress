import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";

// Types adapted to Convex
export interface User {
  _id: Id<"users">;
  id: string; // Keeping for compatibility, mapped from _id
  name: string;
  email: string;
  role: "admin" | "editor" | "lector";
  createdAt: string;
  lastLogin: string;
}

export interface NewsArticle {
  _id: Id<"articles">;
  id: string;
  title: string;
  section: string;
  imageUrl: string;
  description: string;
  content: string;
  author: string;
  date: string;
  readTime: number;
  featured: boolean;
  publishDate?: string;
}

export interface Comment {
  _id: Id<"comments">;
  id: string;
  articleId: string; // Mapped from Convex articleId
  articleTitle?: string; // Need to fetch separately or join
  author: string;
  email: string;
  content: string;
  date: string;
  status: "pending" | "approved" | "rejected";
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
  facebookUrl: string;
  twitterUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  contactEmail: string;
  articlesPerPage: number;
  enableComments: boolean;
  moderateComments: boolean;
  googleAnalyticsId: string;
  enableNewsletter: boolean;
}

export interface Analytics {
  totalViews: number;
  totalArticles: number;
  totalUsers: number;
  publishedToday: number;
  viewsToday: number;
  viewsThisWeek: number;
  viewsThisMonth: number;
  topArticles: Array<{ id: string; title: string; views: number }>;
  viewsBySection: Record<string, number>;
  viewsByDay: Array<{ date: string; views: number }>;
}

export interface ActivityLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  type: 'article' | 'user' | 'settings' | 'comment';
}

interface AdminContextType {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;

  // Users
  users: User[];
  addUser: (user: any) => void; // Simplified for now
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Articles
  articles: NewsArticle[];
  addArticle: (article: any) => void;
  updateArticle: (id: string, updates: Partial<NewsArticle>) => void;
  deleteArticle: (id: string) => void;
  publishArticle: (id: string) => void;
  unpublishArticle: (id: string) => void;

  // Site Settings
  siteSettings: SiteSettings;
  updateSiteSettings: (settings: Partial<SiteSettings>) => Promise<void>;

  // Analytics
  analytics: Analytics;

  // Activity Log
  activityLog: ActivityLogEntry[];
  addActivityLog: (entry: any) => void;

  // Comments (for moderation)
  comments: Comment[];
  addComment: (comment: any) => Promise<void>;
  approveComment: (id: string) => void;
  rejectComment: (id: string) => void;
  deleteComment: (id: string) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Default settings for fallback
const defaultSiteSettings: SiteSettings = {
  siteName: 'NovaPress',
  siteDescription: 'Perspectivas globales, impacto local.',
  logo: '',
  favicon: '',
  primaryColor: '#4f46e5',
  secondaryColor: '#0f172a',
  facebookUrl: '#',
  twitterUrl: '#',
  instagramUrl: '#',
  youtubeUrl: '#',
  contactEmail: 'contacto@pdp.com',
  articlesPerPage: 10,
  enableComments: true,
  moderateComments: true,
  googleAnalyticsId: '',
  enableNewsletter: true
};

const defaultAnalytics: Analytics = {
  totalViews: 0,
  totalArticles: 0,
  totalUsers: 0,
  publishedToday: 0,
  viewsToday: 0,
  viewsThisWeek: 0,
  viewsThisMonth: 0,
  topArticles: [],
  viewsBySection: {},
  viewsByDay: []
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Convex Hooks - MOCKED FOR OFFLINE DEV
  // const convexUsers = useQuery(api.users.getAll) || [];
  // const convexArticles = useQuery(api.articles.getAll) || [];
  // const convexComments = useQuery(api.comments.getAll) || [];

  const convexUsers: any[] = [];
  const convexArticles: any[] = [
    {
      _id: "art_politics_1",
      title: "Debate clave por el Presupuesto Participativo en Los Hornos",
      section: "politica",
      imageUrl: "https://images.unsplash.com/photo-1541872703-74c59636a226?q=80&w=2057&auto=format&fit=crop",
      description: "Vecinos y delegados municipales discutieron la asignación de fondos para obras hidráulicas y luminarias en la zona sur.",
      content: "Una jornada intensa se vivió este fin de semana en el Club Comunal de Los Hornos...",
      author: "Mariana López",
      date: new Date().toISOString(),
      readTime: 5,
      featured: true
    },
    {
      _id: "art_barrios_1",
      title: "Inauguran nuevo Centro Comunitario en Villa Elvira",
      section: "barrios",
      imageUrl: "https://images.unsplash.com/photo-1577495508048-b635879837f1?q=80&w=1974&auto=format&fit=crop",
      description: "El espacio brindará apoyo escolar, talleres de oficio y asistencia alimentaria para más de 200 familias del barrio.",
      content: "Con la presencia de referentes barriales y autoridades locales, se cortó la cinta del nuevo centro...",
      author: "Juan Pérez",
      date: new Date(Date.now() - 86400000).toISOString(),
      readTime: 3,
      featured: false
    },
    {
      _id: "art_servicios_1",
      title: "Feria del Productor: Precios bajos en Plaza Moreno",
      section: "servicios",
      imageUrl: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=2070&auto=format&fit=crop",
      description: "Miles de platenses aprovecharon las ofertas en frutas y verduras directas del cordón frutihortícola.",
      content: "Desde las 8 de la mañana, los puestos se instalaron frente a la Catedral ofreciendo...",
      author: "Roberto Gómez",
      date: new Date(Date.now() - 172800000).toISOString(),
      readTime: 4,
      featured: false
    },
    {
      _id: "art_politics_2",
      title: "El Concejo Deliberante aprueba plan de asfalto para San Carlos",
      section: "politica",
      imageUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070&auto=format&fit=crop",
      description: "Tras meses de reclamos vecinales, se votó unánimemente la pavimentación de 20 cuadras críticas.",
      content: "La sesión del Concejo estuvo marcada por la presencia de vecinos de San Carlos que celebraron...",
      author: "Ana Martínez",
      date: new Date(Date.now() - 250000000).toISOString(),
      readTime: 6,
      featured: false
    },
    {
      _id: "art_opinion_1",
      title: "La importancia de las asambleas barriales",
      section: "politica",
      imageUrl: "https://images.unsplash.com/photo-1529101091760-6149d4c81f22?q=80&w=2070&auto=format&fit=crop",
      description: "Por qué la organización territorial es fundamental para transformar la realidad de nuestros barrios.",
      content: "En tiempos de atomización social, volver a mirarnos a la cara entre vecinos es un acto revolucionario...",
      author: "Carlos Vecino",
      date: new Date(Date.now() - 300000000).toISOString(),
      readTime: 8,
      featured: false
    },
    {
      _id: "art_barrios_2",
      title: "Operativo de limpieza y zanjeo en Altos de San Lorenzo",
      section: "barrios",
      imageUrl: "https://images.unsplash.com/photo-1590674899505-1c5c4195c60c?q=80&w=2070&auto=format&fit=crop",
      description: "Cuadrillas municipales trabajaron durante el fin de semana para prevenir inundaciones ante las próximas lluvias.",
      content: "Las tareas se concentraron en las calles 19 y 80, una zona históricamente afectada...",
      author: "Redacción",
      date: new Date(Date.now() - 400000000).toISOString(),
      readTime: 2,
      featured: false
    },
    {
      _id: "art_seguridad_1",
      title: "Alerta por robo de cables en City Bell y Gonnet",
      section: "seguridad",
      imageUrl: "https://images.unsplash.com/photo-1555664424-778a6902201b?q=80&w=2070&auto=format&fit=crop",
      description: "Vecinos denuncian cortes de luz y teléfono constantes. Exigen mayor patrullaje policial en la zona norte.",
      content: "La problemática del cobre sigue afectando los servicios públicos en la zona norte de La Plata...",
      author: "Redacción",
      date: new Date(Date.now() - 10000000).toISOString(),
      readTime: 3,
      featured: false
    },
    {
      _id: "art_deportes_1",
      title: "Liga Amateur: Resultados de la fecha 12",
      section: "deportes",
      imageUrl: "https://images.unsplash.com/photo-1624880357913-a8539238245b?q=80&w=2070&auto=format&fit=crop",
      description: "Todos los goles y las polémicas de una jornada apasionante en las canchas de la región.",
      content: "El puntero Everton no pudo en su visita a CRIBA y el campeonato se pone al rojo vivo...",
      author: "Deportes LP",
      date: new Date(Date.now() - 500000000).toISOString(),
      readTime: 5,
      featured: false
    },
    {
      _id: "art_extrategia_1",
      title: "Estrategias de desarrollo urbano para el Gran La Plata",
      section: "extrategia",
      imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?q=80&w=2070&auto=format&fit=crop",
      description: "Un análisis académico sobre cómo planificar el crecimiento demográfico hacia la periferia.",
      content: "El crecimiento desordenado de la mancha urbana requiere una intervención estratégica urgente...",
      author: "Arq. González",
      date: new Date(Date.now() - 600000000).toISOString(),
      readTime: 10,
      featured: true
    },
    {
      _id: "art_servicios_2",
      title: "Costos de construcción: ¿Cuánto sale ampliar una casa hoy?",
      section: "servicios",
      imageUrl: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2071&auto=format&fit=crop",
      description: "El metro cuadrado en la periferia platense subió un 15% en el último mes. Consejos para acopiar materiales.",
      content: "Muchos vecinos que autoconstruyen sus viviendas se ven obligados a frenar obras...",
      author: "Construcción Hoy",
      date: new Date(Date.now() - 150000000).toISOString(),
      readTime: 4,
      featured: false
    },
    {
      _id: "art_politica_3",
      title: "Tensión en la legislatura por la Ley de Humedales",
      section: "politica",
      imageUrl: "https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=2070&auto=format&fit=crop",
      description: "Organizaciones ambientalistas de la región se movilizaron exigiendo protección para el Arroyo El Pescado.",
      content: "Con banderas y cánticos, cientos de jóvenes platenses rodearon la legislatura bonaerense...",
      author: "Política Ambiental",
      date: new Date(Date.now() - 50000000).toISOString(),
      readTime: 5,
      featured: false
    },
    {
      _id: "art_opinion_2",
      title: "Seguridad: No alcanza solo con más patrulleros",
      section: "seguridad",
      imageUrl: "https://images.unsplash.com/photo-1490129374591-119139268f87?q=80&w=2070&auto=format&fit=crop",
      description: "Es necesario un abordaje integral que incluya inclusión social, iluminación y participación ciudadana.",
      content: "La inseguridad no se resuelve mágicamente. Requiere políticas de estado...",
      author: "Editorial NovaPress",
      date: new Date(Date.now() - 550000000).toISOString(),
      readTime: 3,
      featured: false
    }
  ];
  const convexComments: any[] = [
    {
      _id: "c1",
      articleId: "art_politics_1",
      author: "Vecino Preocupado",
      email: "vecino@mail.com",
      content: "Es fundamental que se controlen los plazos de estas obras. Siempre prometen y tardan años.",
      date: new Date(Date.now() - 3600000).toISOString(),
      status: "approved"
    },
    {
      _id: "c2",
      articleId: "art_politics_1",
      author: "Laura M.",
      email: "laura@mail.com",
      content: "Excelente iniciativa! Los Hornos necesita estas mejoras urgentes.",
      date: new Date(Date.now() - 7200000).toISOString(),
      status: "approved"
    },
    {
      _id: "c3",
      articleId: "art_deportes_1",
      author: "Hincha de Everton",
      email: "hincha@mail.com",
      content: "El arbitraje fue un desastre, nos robaron el partido.",
      date: new Date(Date.now() - 1000000).toISOString(),
      status: "approved"
    }
  ];

  // const loginMutation = useMutation(api.users.login);
  // const createUserMutation = useMutation(api.users.createUser);
  // const updateUserMutation = useMutation(api.users.update);
  // const deleteUserMutation = useMutation(api.users.remove);

  // const createArticleMutation = useMutation(api.articles.create);
  // const updateArticleMutation = useMutation(api.articles.update);
  // const deleteArticleMutation = useMutation(api.articles.remove);

  // const moderateCommentMutation = useMutation(api.comments.moderate);
  // const deleteCommentMutation = useMutation(api.comments.remove);

  const loginMutation = async (...args: any) => ({ _id: "mock_user_id", name: "Admin User", email: args[0].email, role: "admin" });
  const createUserMutation = async (...args: any) => { };
  const updateUserMutation = async (...args: any) => { };
  const deleteUserMutation = async (...args: any) => { };

  const createArticleMutation = async (...args: any) => { };
  const updateArticleMutation = async (...args: any) => { };
  const deleteArticleMutation = async (...args: any) => { };

  const moderateCommentMutation = async (...args: any) => { };
  const deleteCommentMutation = async (...args: any) => { };

  // Local State for Session
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Restore session
  useEffect(() => {
    const savedUser = localStorage.getItem('pdp_current_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Adapters
  const users: User[] = convexUsers.map(u => ({ ...u, id: u._id }));
  const articles: NewsArticle[] = convexArticles.map(a => ({ ...a, id: a._id }));

  const comments: Comment[] = convexComments.map(c => {
    const article = articles.find(a => a.id === c.articleId);
    return {
      ...c,
      id: c._id,
      articleTitle: article?.title || "Unknown Article",
      status: c.status as "pending" | "approved" | "rejected"
    };
  });

  // Auth Functions
  const login = async (email: string, password: string): Promise<boolean> => {
    const user = await loginMutation({ email, password });
    if (user) {
      const userObj = { ...user, id: user._id } as User;
      setCurrentUser(userObj);
      localStorage.setItem('pdp_current_user', JSON.stringify(userObj));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pdp_current_user');
  };

  // User Functions
  const addUser = async (userData: any) => {
    await createUserMutation(userData);
  };

  const updateUser = async (id: string, updates: Partial<User>) => {
    await updateUserMutation({ id: id as Id<"users">, ...updates });
  };

  const deleteUser = async (id: string) => {
    await deleteUserMutation({ id: id as Id<"users"> });
  };

  // Article Functions
  const addArticle = async (articleData: any) => {
    await createArticleMutation(articleData);
  };

  const updateArticle = async (id: string, updates: Partial<NewsArticle>) => {
    const { _id, id: _, ...cleanUpdates } = updates as any;
    await updateArticleMutation({ id: id as Id<"articles">, ...cleanUpdates });
  };

  const deleteArticle = async (id: string) => {
    await deleteArticleMutation({ id: id as Id<"articles"> });
  };

  const publishArticle = async (id: string) => {
    await updateArticleMutation({
      id: id as Id<"articles">,
      featured: true,
      publishDate: new Date().toISOString()
    });
  };

  const unpublishArticle = async (id: string) => {
    await updateArticleMutation({
      id: id as Id<"articles">,
      featured: false
    });
  };

  // Comment Functions
  const approveComment = async (id: string) => {
    await moderateCommentMutation({ id: id as Id<"comments">, status: "approved" });
  };

  const rejectComment = async (id: string) => {
    await moderateCommentMutation({ id: id as Id<"comments">, status: "rejected" });
  };

  const deleteComment = async (id: string) => {
    await deleteCommentMutation({ id: id as Id<"comments"> });
  };

  // Settings
  // const convexSettings = useQuery(api.settings.get);
  // const updateSettingsMutation = useMutation(api.settings.update);

  const convexSettings = null;
  const updateSettingsMutation = async (...args: any) => { };

  const siteSettings = defaultSiteSettings;

  const updateSiteSettings = async (updates: Partial<SiteSettings>) => {
    // Optimistic update or just wait for re-fetch
    // We need to pass ALL settings to the mutation because it expects them, 
    // or we should update the mutation to accept partials.
    // The current mutation in convex/settings.ts expects ALL fields.
    // Let's assume we pass the merged object.
    const newSettings = { ...siteSettings, ...updates };

    // We need to map the interface to the args expected by the mutation
    // The mutation args match the SiteSettings interface mostly.
    // We need to ensure we don't pass extra fields if any.
    await updateSettingsMutation({
      siteName: newSettings.siteName,
      siteDescription: newSettings.siteDescription,
      contactEmail: newSettings.contactEmail,
      primaryColor: newSettings.primaryColor,
      secondaryColor: newSettings.secondaryColor,
      facebookUrl: newSettings.facebookUrl,
      twitterUrl: newSettings.twitterUrl,
      instagramUrl: newSettings.instagramUrl,
      youtubeUrl: newSettings.youtubeUrl,
      enableComments: newSettings.enableComments,
      moderateComments: newSettings.moderateComments,
      enableNewsletter: newSettings.enableNewsletter,
    });
  };

  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const addActivityLog = (entry: any) => {
    // In real app, push to Convex
    console.log("Log:", entry);
  };

  const value: AdminContextType = {
    currentUser,
    isAuthenticated: !!currentUser,
    login,
    logout,
    users,
    addUser,
    updateUser,
    deleteUser,
    articles,
    addArticle,
    updateArticle,
    deleteArticle,
    publishArticle,
    unpublishArticle,
    siteSettings,
    updateSiteSettings,
    analytics: { ...defaultAnalytics, totalArticles: articles.length, totalUsers: users.length },
    activityLog,
    addActivityLog,
    comments,
    addComment: async (comment) => { console.log("Comment added:", comment); },
    approveComment,
    rejectComment,
    deleteComment
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
