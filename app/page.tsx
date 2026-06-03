"use client";

import Navbar from '@/components/ui/Navbar';
import Hero from '@/components/ui/hero';
import KnowledgeBaseShell from '@/components/ui/KnowledgeBaseShell';

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: 'linear-gradient(180deg, #04060f 0%, #060a18 60%, #04060f 100%)' }}>
      <Navbar />
      <Hero />
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <KnowledgeBaseShell />
      </div>
    </main>
  );
}
