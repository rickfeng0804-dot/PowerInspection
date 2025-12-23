import React, { useState, useRef } from 'react';
import { Device } from '../types';
import { analyzeMeterReading } from '../services/geminiService';

interface DeviceCheckProps {
  device: Device;
  onUpdate: (updatedDevice: Device) => void;
}

export const DeviceCheck: React.FC<DeviceCheckProps> = ({ device, onUpdate }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(device.name);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNameSave = () => {
    if (tempName.trim()) {
        onUpdate({ ...device, name: tempName });
    } else {
        setTempName(device.name);
    }
    setIsEditingName(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const updatedWithImage = { ...device, image: base64 };
      onUpdate(updatedWithImage);

      setIsAnalyzing(true);
      const reading = await analyzeMeterReading(base64);
      setIsAnalyzing(false);

      onUpdate({
        ...updatedWithImage,
        value: reading,
        status: reading === 'N/A' || reading === 'Error' ? 'alert' : 'ok'
      });
    };
    reader.readAsDataURL(file);
  };

  // Status Styles
  const statusColors = {
    pending: 'bg-slate-100 text-slate-500 border-slate-200',
    ok: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    alert: 'bg-rose-50 text-rose-600 border-rose-200',
  };

  return (
    <div className={`bg-white p-5 rounded-lg border transition-all duration-300 ${
        device.status === 'alert' ? 'border-rose-300 shadow-sm shadow-rose-100' : 
        device.status === 'ok' ? 'border-emerald-200 shadow-sm' : 
        'border-slate-200 shadow-sm'
    }`}>
      <div className="flex justify-between items-center mb-4">
        <div className="flex-1 mr-4">
          {isEditingName ? (
            <div className="flex items-center gap-2">
                <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="border border-indigo-300 rounded px-2 py-1 text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    autoFocus
                    placeholder="Device Name"
                />
                <button onClick={handleNameSave} className="text-emerald-600 hover:bg-emerald-50 p-1.5 rounded"><i className="fa-solid fa-check"></i></button>
                <button onClick={() => { setIsEditingName(false); setTempName(device.name); }} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded"><i className="fa-solid fa-times"></i></button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group">
              <h4 className="font-semibold text-slate-800 tracking-tight">{device.name}</h4>
              <button 
                onClick={() => { setIsEditingName(true); setTempName(device.name); }}
                className="text-slate-300 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all p-1"
              >
                <i className="fa-solid fa-pen text-xs"></i>
              </button>
            </div>
          )}
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{device.type.replace('_', ' ')}</span>
        </div>
        <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${statusColors[device.status]}`}>
            {device.status}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Image Section */}
        <div className="flex flex-col gap-2">
            <div 
                className="relative h-32 w-full bg-slate-50 rounded-lg overflow-hidden flex items-center justify-center border-2 border-dashed border-slate-200 cursor-pointer hover:border-indigo-300 transition-colors group"
                onClick={() => fileInputRef.current?.click()}
            >
                {device.image ? (
                    <img src={device.image} alt="Device" className="h-full w-full object-cover" />
                ) : (
                    <div className="flex flex-col items-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                        <i className="fa-solid fa-camera text-xl mb-1"></i>
                        <span className="text-xs">Tap to Capture</span>
                    </div>
                )}
                <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileChange}
                />
                {device.image && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <i className="fa-solid fa-arrows-rotate text-white text-xl"></i>
                    </div>
                )}
            </div>
        </div>

        {/* Data Section */}
        <div className="flex flex-col justify-center">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Reading Value</label>
            <div className="relative group">
                <input 
                    type="text" 
                    value={device.value}
                    onChange={(e) => onUpdate({ ...device, value: e.target.value, status: 'ok' })}
                    placeholder={isAnalyzing ? "AI Analyzing..." : "- - -"}
                    className={`w-full p-2.5 bg-slate-50 border rounded-lg text-lg font-mono tracking-wider focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${
                        isAnalyzing ? 'border-indigo-300 text-indigo-600' : 'border-slate-200 text-slate-700'
                    }`}
                    disabled={isAnalyzing}
                />
                {isAnalyzing ? (
                     <div className="absolute right-3 top-3.5">
                        <i className="fa-solid fa-circle-notch fa-spin text-indigo-500"></i>
                     </div>
                ) : (
                    <div className="absolute right-3 top-3.5 text-slate-300 pointer-events-none group-hover:text-indigo-400 transition-colors">
                        <i className="fa-solid fa-keyboard"></i>
                    </div>
                )}
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 pl-1">
                {isAnalyzing ? 'Gemini AI is processing visual data...' : 'Verify reading manually if needed.'}
            </p>
        </div>
      </div>
    </div>
  );
};