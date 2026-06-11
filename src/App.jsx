import { useState } from 'react';
import MemeGenerator from './components/MemeGenerator';
import Gallery from './components/Gallery';

function App() {
  const [activeTab, setActiveTab] = useState('generator');

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="sticky top-0 z-50 bg-blue-600 px-4 py-3 text-white shadow-md sm:py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3 text-base sm:justify-start sm:gap-8 sm:text-lg">
          <button 
            onClick={() => setActiveTab('generator')}
            className={`rounded-md px-2 py-1 font-bold transition ${activeTab === 'generator' ? 'border-b-2 border-yellow-300 text-yellow-300' : 'opacity-80 hover:opacity-100'}`}
          >
             Générateur
          </button>
          <button 
            onClick={() => setActiveTab('gallery')}
            className={`rounded-md px-2 py-1 font-bold transition ${activeTab === 'gallery' ? 'border-b-2 border-yellow-300 text-yellow-300' : 'opacity-80 hover:opacity-100'}`}
          >
            Galerie
          </button>
        </div>
      </nav>
      
      <main className="py-5 sm:py-8">
        {activeTab === 'generator' ? <MemeGenerator /> : <Gallery />}
      </main>
    </div>
  );
}

export default App;
