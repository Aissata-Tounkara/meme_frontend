import { useState, useRef } from 'react';
import { toPng } from 'html-to-image';
import api from '../api/axios';

export default function MemeGenerator() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const memeRef = useRef(null);
  const dataUrlToBlob = async (dataUrl) => {
  const response = await fetch(dataUrl);
    return await response.blob();
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const createSharePage = async (dataUrl) => {
  try {
    const blob = await dataUrlToBlob(dataUrl);
    const file = new File([blob], `meme-${Date.now()}.png`, { type: 'image/png' });

    const formData = new FormData();
    formData.append('image', file);
    formData.append('top_text', topText);
    formData.append('bottom_text', bottomText);

    const response = await api.post('/memes/share', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json',
      },
    });

    return response.data.data.share_page_url;
  } catch (error) {
    console.error('Erreur création page partage:', error);
    return null;
  }
};

    const handleImageUpload = async (e) => {
      const file = e.target.files[0];

      if (file) {
        setImage(file);

        const base64 = await convertToBase64(file);
        setImagePreview(base64);
      }
    };

  const handleDownload = async () => {
    if (!memeRef.current) {
      alert('Aucun mème à télécharger');
      return;
    }

    try {
      console.log('Début du téléchargement...');
      const dataUrl = await toPng(memeRef.current, { 
        cacheBust: true,
        quality: 1.0,
        pixelRatio: 2,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });
      
      console.log('Image convertie, création du lien...');
      const link = document.createElement('a');
      link.download = `meme-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      
      console.log('Téléchargement réussi');
      setSuccessMessage('Mème téléchargé avec succès !');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      alert(`Erreur lors du téléchargement: ${error.message}`);
    }
  };

  const handleSave = async () => {
    if (!image) {
      alert("Veuillez d'abord choisir une image !");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('image', image);
    formData.append('top_text', topText);
    formData.append('bottom_text', bottomText);

    try {
      const response = await api.post('/memes', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json'
        }
      });
      
      console.log('Mème sauvegardé:', response.data);
      setSuccessMessage('Mème sauvegardé avec succès !');
      setTimeout(() => setSuccessMessage(''), 3000);
      
      setImage(null);
      setImagePreview(null);
      setTopText('');
      setBottomText('');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      if (error.response) {
        console.error('Détails:', error.response.data);
        alert(`Erreur: ${error.response.data.message || 'Erreur serveur'}`);
      } else {
        alert('Erreur de connexion au serveur');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
      if (!memeRef.current) {
        alert('Aucun mème à partager');
        return;
      }

      try {
        const dataUrl = await toPng(memeRef.current, {
          cacheBust: true,
          quality: 1.0,
          pixelRatio: 2,
        });

        const shareUrl = await createSharePage(dataUrl);

        if (shareUrl) {
          const text = `Regarde ce mème\n\n${shareUrl}`;

          if (navigator.share) {
            await navigator.share({
              title: 'Mon mème',
              text,
              url: shareUrl,
            });
          } else {
            window.open(
              `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
              '_blank'
            );
          }

          setSuccessMessage('Lien de partage créé !');
        } else {
          const link = document.createElement('a');
          link.download = `meme-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();
        }
      } catch (error) {
        console.error(error);
        alert('Erreur partage');
      }
    };
    const handleWhatsApp = async () => {
      const dataUrl = await toPng(memeRef.current);

      const shareUrl = await createSharePage(dataUrl);

      if (shareUrl) {
        const text = `Regarde ce mème\n\n${shareUrl}`;
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
      }
    };

    const handleFacebook = async () => {
  const dataUrl = await toPng(memeRef.current);

  const shareUrl = await createSharePage(dataUrl);

  if (shareUrl) {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      '_blank'
    );
  }
};

  const textStyle = "font-['Impact'] text-white uppercase text-center absolute left-0 right-0 px-2 text-[clamp(1.5rem,8vw,3rem)] leading-tight break-words";
  const textShadow = { textShadow: '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000' };

  return (
    <div className="mx-auto max-w-5xl px-4 py-2 sm:px-6">
      <h1 className="mb-5 text-center text-2xl font-bold text-gray-800 sm:mb-6 sm:text-3xl">Générateur de Mèmes</h1>
      
      {successMessage && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-center font-semibold text-green-700">
          {successMessage}
        </div>
      )}
      
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
        <div className="space-y-4 rounded-xl bg-white p-4 shadow-md sm:p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">1. Choisir une image</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              className="block w-full cursor-pointer text-sm text-gray-500 file:mb-2 file:mr-3 file:rounded-full file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 sm:file:mb-0"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">2. Texte du haut</label>
            <input 
              type="text" 
              placeholder="QUAND TU RÉUSSIS..." 
              value={topText} 
              onChange={(e) => setTopText(e.target.value)} 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">3. Texte du bas</label>
            <input 
              type="text" 
              placeholder="...ET QUE PERSONNE N'EST LÀ" 
              value={bottomText} 
              onChange={(e) => setBottomText(e.target.value)} 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          
          <div className="grid gap-3 pt-4 sm:grid-cols-2">
            <button 
              onClick={handleDownload} 
              className="rounded-lg bg-green-500 p-3 font-bold text-white transition hover:bg-green-600"
            >
               Télécharger
            </button>

            <button 
              onClick={handleSave} 
              disabled={loading}
              className={`rounded-lg p-3 font-bold transition ${
                loading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {loading ? '⏳ Sauvegarde...' : ' Sauvegarder'}
            </button>
          </div>

          <div className="grid gap-3 pt-2">
            <button 
            onClick={handleShare} 
              className="w-full rounded-lg bg-purple-600 p-3 font-bold text-white transition hover:bg-purple-700"
            >
               Partager
            </button>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={handleWhatsApp}
                className="rounded-lg bg-green-500 p-3 font-semibold text-white transition hover:bg-green-600"
              >
                WhatsApp
              </button>

              <button
                onClick={handleFacebook}
                className="rounded-lg bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Facebook
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-start justify-center rounded-xl bg-gray-200 p-3 sm:p-4">
          <div ref={memeRef} className="relative inline-block w-full max-w-full overflow-hidden bg-white shadow-2xl sm:w-auto">
            {imagePreview ? (
              <img 
                src={imagePreview} 
                alt="Meme" 
                className="h-auto max-h-[70vh] w-full rounded object-contain sm:w-auto"
                crossOrigin="anonymous" 
              />
            ) : (
              <div className="flex aspect-square w-full max-w-[20rem] items-center justify-center rounded bg-gray-300 p-6 text-center font-bold text-gray-500 sm:h-80 sm:w-80">
                L'aperçu apparaîtra ici
              </div>
            )}
            
            {imagePreview && (
              <>
                <div className={`${textStyle} top-4`} style={textShadow}>{topText}</div>
                <div className={`${textStyle} bottom-4`} style={textShadow}>{bottomText}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
