import React, { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Save, ArrowLeft, Upload, Image as ImageIcon, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { ProtectedRoute } from '../../components/admin/ProtectedRoute';

const AcademicVolumeEditorContent: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEditing = Boolean(id);

    const createVolume = useMutation(api.academic.createVolume);
    const updateVolume = useMutation(api.academic.updateVolume);
    const generateUploadUrl = useMutation(api.articles.generateUploadUrl); // Reuse existing upload logic

    const existingVolume = useQuery(api.academic.getVolumeById, isEditing ? { id: id as Id<"academic_volumes"> } : "skip");

    const [formData, setFormData] = useState({
        title: '',
        volumeNumber: 1,
        year: new Date().getFullYear(),
        description: '',
        coverImage: '',
        isPublished: false
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load existing data
    React.useEffect(() => {
        if (existingVolume) {
            setFormData({
                title: existingVolume.title,
                volumeNumber: existingVolume.volumeNumber,
                year: existingVolume.year,
                description: existingVolume.description,
                coverImage: existingVolume.coverImage || '',
                isPublished: existingVolume.isPublished
            });
            setPreviewUrl(existingVolume.coverImage || '');
        }
    }, [existingVolume]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error('Solo se permiten imágenes');
                return;
            }
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleUpload = async (): Promise<Id<"_storage"> | null> => {
        if (!selectedFile) return null;
        try {
            const postUrl = await generateUploadUrl();
            const result = await fetch(postUrl, {
                method: "POST",
                headers: { "Content-Type": selectedFile.type },
                body: selectedFile,
            });
            if (!result.ok) throw new Error("Upload failed");
            const { storageId } = await result.json();
            return storageId;
        } catch (error) {
            console.error("Error uploading file:", error);
            toast.error("Error al subir la imagen");
            return null;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            let storageId: Id<"_storage"> | undefined = undefined;
            if (selectedFile) {
                const uploadedId = await handleUpload();
                if (!uploadedId) return;
                storageId = uploadedId;
            }

            if (isEditing && id) {
                await updateVolume({
                    id: id as Id<"academic_volumes">,
                    ...formData,
                    storageId,
                });
                toast.success('Volumen actualizado');
            } else {
                await createVolume({
                    ...formData,
                    storageId,
                });
                toast.success('Volumen creado');
            }
            navigate('/panel/extrategia'); // Assuming this route exists or will exist
        } catch (error) {
            console.error(error);
            toast.error('Error al guardar');
        }
    };

    return (
        <AdminLayout>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/panel/extrategia')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold">
                                {isEditing ? 'Editar Volumen' : 'Nuevo Volumen'}
                            </h1>
                            <p className="text-gray-600">
                                {isEditing ? 'Modifica los datos del volumen' : 'Crea una nueva edición de EXTRATEGIA'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleSubmit}
                        className="px-6 py-2.5 bg-[var(--color-brand-primary)] text-white rounded-lg font-semibold hover:opacity-90 transition-all flex items-center gap-2"
                    >
                        <Save size={20} />
                        Guardar
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--color-brand-primary)]/20 focus:border-[var(--color-brand-primary)] outline-none"
                                        placeholder="Ej: Desafíos Económicos 2025"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Número de Volumen</label>
                                    <input
                                        type="number"
                                        value={formData.volumeNumber}
                                        onChange={e => setFormData(prev => ({ ...prev, volumeNumber: parseInt(e.target.value) }))}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--color-brand-primary)]/20 focus:border-[var(--color-brand-primary)] outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Año</label>
                                    <input
                                        type="number"
                                        value={formData.year}
                                        onChange={e => setFormData(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--color-brand-primary)]/20 focus:border-[var(--color-brand-primary)] outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                    rows={4}
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--color-brand-primary)]/20 focus:border-[var(--color-brand-primary)] outline-none resize-none"
                                    placeholder="Resumen del contenido de este volumen..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Cover Image */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                                <ImageIcon size={20} className="text-gray-400" />
                                Portada
                            </h3>

                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="aspect-[3/4] rounded-lg border-2 border-dashed border-gray-300 hover:border-[var(--color-brand-primary)] transition-colors cursor-pointer flex flex-col items-center justify-center bg-gray-50 overflow-hidden relative group"
                            >
                                {previewUrl ? (
                                    <>
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Upload className="text-white" size={32} />
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center p-4">
                                        <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                                        <p className="text-sm text-gray-500">Click para subir portada</p>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>

                        {/* Publishing Status */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                                <BookOpen size={20} className="text-gray-400" />
                                Estado
                            </h3>

                            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={formData.isPublished}
                                    onChange={e => setFormData(prev => ({ ...prev, isPublished: e.target.checked }))}
                                    className="w-5 h-5 rounded border-gray-300 text-[var(--color-brand-primary)] focus:ring-[var(--color-brand-primary)]"
                                />
                                <span className="font-medium text-gray-700">Publicado</span>
                            </label>
                        </div>
                    </div>
                </div>
            </motion.div>
        </AdminLayout>
    );
};

export const AcademicVolumeEditor: React.FC = () => {
    return (
        <ProtectedRoute requiredRole="admin">
            <AcademicVolumeEditorContent />
        </ProtectedRoute>
    );
};
