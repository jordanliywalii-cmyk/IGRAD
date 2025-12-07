import React, { useState } from 'react';
import { editImage } from '../services/geminiService';
import { Loader2, Upload, Wand2 } from 'lucide-react';

const ImageEditor: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultUrl(null);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile || !prompt) return;
    setLoading(true);
    try {
      const result = await editImage(selectedFile, prompt);
      setResultUrl(result);
    } catch (error) {
      alert("Failed to edit image. Ensure API key is set and valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 bg-orange-100 rounded-xl">
          <Wand2 className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Magic Notes Editor</h2>
          <p className="text-sm text-gray-500">Use AI to cleanup whiteboard photos or notes</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Input Area */}
        <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors relative cursor-pointer group">
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          {!previewUrl ? (
            <div className="flex flex-col items-center text-gray-400 group-hover:text-green-600 transition-colors">
              <Upload className="w-12 h-12 mb-3" />
              <span className="text-sm font-bold">Tap to upload image</span>
            </div>
          ) : (
            <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-xl shadow-md" />
          )}
        </div>

        {/* Prompt Area */}
        <div className="flex gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'Make background white', 'Sharpen text'"
            className="flex-1 rounded-xl border-gray-200 border px-4 py-3 focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none bg-gray-50"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !selectedFile || !prompt}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-lg shadow-orange-200 whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Magic Edit"}
          </button>
        </div>

        {/* Result Area */}
        {resultUrl && (
          <div className="mt-6">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center"><span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span> Edited Result</h3>
            <div className="p-2 bg-gray-50 border border-gray-100 rounded-2xl">
                <img src={resultUrl} alt="Edited result" className="w-full rounded-xl shadow-md" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditor;