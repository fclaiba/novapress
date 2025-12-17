import React from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { Separator } from '../components/ui/separator';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Heart, BookOpen, Users } from 'lucide-react';

export const FoundationPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="bg-[var(--color-brand-primary)] text-white py-16 md:py-24">
                <div className="container mx-auto px-5 md:px-10 lg:px-[60px]">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                            Fundación Vecinos Unidos
                        </h1>
                        <p className="text-xl md:text-2xl text-white/90 leading-relaxed">
                            Construyendo comunidad y oportunidades a través de la formación y el compromiso social.
                        </p>
                    </div>
                </div>
            </section>

            {/* EVE Section */}
            <section className="py-16 md:py-20">
                <div className="container mx-auto px-5 md:px-10 lg:px-[60px]">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
                            <div>
                                <SectionHeader title="Escuela de Valores y Empleo" />
                                <p className="text-lg text-gray-700 leading-relaxed mb-6">
                                    La Escuela de Valores y Empleo (EVE) es el corazón de nuestra fundación. Nacida con el objetivo de brindar herramientas reales para la inserción laboral y el desarrollo personal de los vecinos de la periferia platense.
                                </p>
                                <p className="text-lg text-gray-700 leading-relaxed mb-6">
                                    Creemos profundamente en que la capacitación técnica debe ir de la mano con la formación humana. Por eso, nuestros cursos no solo enseñan un oficio, sino que promueven valores de solidaridad, responsabilidad y trabajo en equipo.
                                </p>
                                <ul className="space-y-4 mt-8">
                                    <li className="flex items-start gap-3">
                                        <div className="bg-[var(--color-brand-primary)]/10 p-2 rounded-lg text-[var(--color-brand-primary)]">
                                            <BookOpen size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">Formación en Oficios</h4>
                                            <p className="text-gray-600">Electricidad, Plomería, Construcción en Seco y Programación.</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <div className="bg-[var(--color-brand-primary)]/10 p-2 rounded-lg text-[var(--color-brand-primary)]">
                                            <Users size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">Talleres Comunitarios</h4>
                                            <p className="text-gray-600">Espacios de encuentro, apoyo escolar y actividades recreativas.</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <div className="bg-[var(--color-brand-primary)]/10 p-2 rounded-lg text-[var(--color-brand-primary)]">
                                            <Heart size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">Bolsa de Empleo</h4>
                                            <p className="text-gray-600">Conectamos a nuestros egresados con oportunidades laborales en la región.</p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/3]">
                                <ImageWithFallback
                                    src="https://images.unsplash.com/photo-1531545514256-b1400bc00f31?q=80&w=1974&auto=format&fit=crop"
                                    alt="Clase en la Escuela de Valores y Empleo"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>

                        <Separator className="my-16" />

                        {/* Misión y Visión Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                            <div className="p-8 rounded-xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow">
                                <h3 className="text-2xl font-bold mb-4 text-[var(--color-brand-primary)]">Nuestra Misión</h3>
                                <p className="text-gray-600">
                                    Potenciar el desarrollo integral de las personas a través de la educación y el trabajo digno.
                                </p>
                            </div>
                            <div className="p-8 rounded-xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow">
                                <h3 className="text-2xl font-bold mb-4 text-[var(--color-brand-primary)]">Nuestra Visión</h3>
                                <p className="text-gray-600">
                                    Ser un referente de transformación social en La Plata, donde cada vecino tenga la oportunidad de progresar.
                                </p>
                            </div>
                            <div className="p-8 rounded-xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow">
                                <h3 className="text-2xl font-bold mb-4 text-[var(--color-brand-primary)]">Cómo Ayudar</h3>
                                <p className="text-gray-600">
                                    Sumate como voluntario, donante o empresa mentora. Tu aporte construye futuro.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
