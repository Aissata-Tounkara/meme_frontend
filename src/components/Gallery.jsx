import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Gallery() {
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

  useEffect(() => {
    let cancelled = false;

    const fetchMemes = async () => {
      try {
        const response = await api.get('/memes');
        if (!cancelled) setMemes(response.data);
      } catch (error) {
        console.error('Erreur de chargement :', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchMemes();

    return () => {
      cancelled = true;
    };
  }, []);

  const textStyle =
    "font-['Impact'] text-white uppercase text-center px-2 text-[clamp(1.25rem,6vw,1.875rem)] leading-tight break-words";

  const textShadow = {
    textShadow:
      '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
  };

  if (loading) {
    return (
      <div className="px-4 py-10 text-center">
        Chargement de la galerie...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
      <h2 className="mb-5 text-center text-2xl font-bold text-gray-800 sm:mb-6 sm:text-3xl">
        Galerie des Mèmes Créés
      </h2>

      {memes.length === 0 ? (
        <p className="text-center text-gray-500">
          Aucun mème pour le moment. Créez-en un !
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {memes.map((meme) => (
            <div
              key={meme.id}
              className="overflow-hidden rounded-xl bg-white shadow-lg transition hover:shadow-xl"
            >
              <div className="relative">
                <img
                  src={`${backendUrl}/storage/${meme.image_path}`}
                  alt="Meme"
                  className="h-auto w-full"
                />

                {meme.top_text && (
                  <div
                    className={`${textStyle} absolute top-2 left-0 right-0`}
                    style={textShadow}
                  >
                    {meme.top_text}
                  </div>
                )}

                {meme.bottom_text && (
                  <div
                    className={`${textStyle} absolute bottom-2 left-0 right-0`}
                    style={textShadow}
                  >
                    {meme.bottom_text}
                  </div>
                )}
              </div>

              <div className="p-4 text-center text-sm text-gray-500">
                Créé le{' '}
                {new Date(meme.created_at).toLocaleDateString('fr-FR')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
