import React, { useState, useRef } from 'react';
import { AppView, InspectionReport, Location, Device } from './types';
import { INITIAL_LOCATIONS, DEFAULT_SITE_MAP } from './constants';
import { DeviceCheck } from './components/DeviceCheck';
import { SignaturePad } from './components/SignaturePad';
import { generatePDF } from './services/pdfService';

function App() {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  
  // Inspection State
  const [locations, setLocations] = useState<Location[]>(INITIAL_LOCATIONS);
  const [currentLocationId, setCurrentLocationId] = useState<number | null>(null);
  const [startTime] = useState(new Date().toISOString());
  const [siteMapImage, setSiteMapImage] = useState<string | null>(DEFAULT_SITE_MAP);
  
  // Editing State (Location Names)
  const [editingLocationId, setEditingLocationId] = useState<number | null>(null);
  const [tempLocationName, setTempLocationName] = useState('');

  // Signatures
  const [inspectorName, setInspectorName] = useState('John Doe');
  const [supervisorName, setSupervisorName] = useState('Jane Smith');
  const [inspectorSig, setInspectorSig] = useState('');
  const [supervisorSig, setSupervisorSig] = useState('');

  // Report Generation State
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);

  // Derived State
  const completedLocations = locations.filter(l => l.status === 'completed').length;
  const progress = (completedLocations / locations.length) * 100;
  const activeLocation = locations.find(l => l.id === currentLocationId);

  // --- Handlers ---

  const handleLocationCheckIn = (locId: number) => {
    if (editingLocationId === locId) return;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setLocations(prev => prev.map(loc => {
           if (loc.id !== locId) return loc;
           return {
             ...loc,
             checkInTime: new Date().toLocaleTimeString(),
             lat: latitude,
             lng: longitude,
             status: 'pending'
           };
        }));
        setCurrentLocationId(locId);
        setView(AppView.INSPECTION);
      }, (error) => {
        alert("System Notice: " + error.message + ". Using mock coordinates.");
        setCurrentLocationId(locId);
        setView(AppView.INSPECTION);
      });
    } else {
        alert("Geolocation not available.");
        setCurrentLocationId(locId);
        setView(AppView.INSPECTION);
    }
  };

  const updateDevice = (locId: number, updatedDevice: Device) => {
    setLocations(prev => prev.map(loc => {
        if (loc.id !== locId) return loc;
        return {
            ...loc,
            devices: loc.devices.map(d => d.id === updatedDevice.id ? updatedDevice : d)
        };
    }));
  };

  const completeLocation = (locId: number) => {
    setLocations(prev => prev.map(loc => 
        loc.id === locId ? { ...loc, status: 'completed' } : loc
    ));
    setCurrentLocationId(null);
    setView(AppView.DASHBOARD);
  };

  const finishInspection = () => {
    setView(AppView.REVIEW);
  };

  const handleGenerateReport = () => {
    const report: InspectionReport = {
        id: `INS-${Date.now()}`,
        inspectorName,
        supervisorName,
        startTime,
        endTime: new Date().toISOString(),
        locations,
        inspectorSignature: inspectorSig,
        supervisorSignature: supervisorSig,
        completed: true
    };
    
    const url = generatePDF(report);
    setGeneratedPdfUrl(url);
  };

  const sendEmail = () => {
    if (!generatedPdfUrl) return;
    const subject = encodeURIComponent(`Inspection Report - ${new Date().toLocaleDateString()}`);
    const body = encodeURIComponent(`Please find the attached inspection report.\n\nInspector: ${inspectorName}\nSupervisor: ${supervisorName}`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const handleSiteMapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSiteMapImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Editing Handlers
  const startEditingLocation = (e: React.MouseEvent, loc: Location) => {
    e.stopPropagation();
    setEditingLocationId(loc.id);
    setTempLocationName(loc.name);
  };

  const saveLocationName = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editingLocationId && tempLocationName.trim()) {
        setLocations(prev => prev.map(l => l.id === editingLocationId ? { ...l, name: tempLocationName } : l));
    }
    setEditingLocationId(null);
  };

  const cancelEditingLocation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingLocationId(null);
  };

  // --- Renderers ---

  const renderDashboard = () => (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-32">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8 sticky top-0 bg-slate-50/95 backdrop-blur z-20 py-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-500 rounded-lg shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white">
                <i className="fa-solid fa-layer-group text-lg"></i>
            </div>
            <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">豪豐科技巡檢</h1>
                <span className="text-xs text-slate-500 font-medium tracking-wide">SYSTEM V2.0</span>
            </div>
        </div>
        <div className="text-right hidden sm:block">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Session Time</div>
            <div className="text-sm font-mono text-slate-700">{new Date(startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        </div>
      </div>

      {/* Stats & Progress */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-2 bg-white rounded-xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
             <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Inspection Progress</span>
                <span className="text-2xl font-bold text-indigo-600 font-mono">{Math.round(progress)}%</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-2 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }}></div>
             </div>
             <p className="text-xs text-slate-400 mt-3">
                {completedLocations} of {locations.length} checkpoints completed. Next cycle in 2 hours.
             </p>
        </div>
        
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-center items-center relative">
             <div className="text-3xl font-bold text-slate-800 mb-1 font-mono">{locations.reduce((acc, l) => acc + l.devices.length, 0)}</div>
             <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Devices</div>
             <div className="absolute top-3 right-3 text-slate-200">
                <i className="fa-solid fa-server text-4xl"></i>
             </div>
        </div>
      </div>

      {/* Site Map Section */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm mb-8">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <i className="fa-solid fa-map text-indigo-500"></i>
                巡檢路線圖 (Site Map)
            </h3>
            <label className="cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2">
                <i className="fa-solid fa-cloud-arrow-up"></i>
                Upload Map
                <input type="file" className="hidden" accept="image/*" onChange={handleSiteMapUpload} />
            </label>
        </div>
        <div className="w-full aspect-[21/9] bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-200 relative group">
            {siteMapImage ? (
                <img src={siteMapImage} alt="Site Map" className="w-full h-full object-contain" />
            ) : (
                <div className="text-center text-slate-400">
                    <i className="fa-regular fa-image text-3xl mb-2"></i>
                    <p className="text-sm">No map uploaded yet</p>
                </div>
            )}
        </div>
      </div>

      {/* Locations Grid */}
      <h3 className="font-bold text-slate-800 mb-4 px-1">Checkpoints</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map(loc => (
          <div key={loc.id} className={`group relative bg-white rounded-lg p-4 border transition-all duration-200 hover:-translate-y-1 ${
            loc.status === 'completed' 
                ? 'border-emerald-200 shadow-sm' 
                : 'border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/10'
          }`}
          onClick={() => handleLocationCheckIn(loc.id)}
          >
            {/* Status Indicator Line */}
            <div className={`absolute top-4 left-0 w-1 h-8 rounded-r ${loc.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-300 group-hover:bg-indigo-500 transition-colors'}`}></div>

            <div className="pl-3">
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">LOC-{String(loc.id).padStart(2, '0')}</span>
                    {loc.status === 'completed' ? 
                        <i className="fa-solid fa-circle-check text-emerald-500 text-lg"></i> : 
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300 group-hover:border-indigo-400"></div>
                    }
                </div>
                
                <h3 className="text-sm font-bold text-slate-800 mb-2 min-h-[24px] flex items-center pr-6">
                    {editingLocationId === loc.id ? (
                        <div className="flex items-center gap-1 w-full relative z-10" onClick={(e) => e.stopPropagation()}>
                            <input
                                type="text"
                                value={tempLocationName}
                                onChange={(e) => setTempLocationName(e.target.value)}
                                className="w-full border border-indigo-400 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                                autoFocus
                                onClick={(e) => e.stopPropagation()}
                            />
                            <button onClick={saveLocationName} className="text-emerald-600 bg-emerald-50 p-1 rounded"><i className="fa-solid fa-check"></i></button>
                        </div>
                    ) : (
                        <>
                            <span className="truncate flex-1">{loc.name}</span>
                            <button 
                                onClick={(e) => startEditingLocation(e, loc)}
                                className="text-slate-300 hover:text-indigo-500 opacity-0 lg:group-hover:opacity-100 transition-opacity p-1 absolute right-2 top-8"
                            >
                                <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                        </>
                    )}
                </h3>

                <div className="flex items-center justify-between mt-4">
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                        <i className="fa-regular fa-clock"></i>
                        {loc.checkInTime || '- - : - -'}
                    </div>
                    <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200">
                        {loc.devices.length} Devices
                    </span>
                </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Action Bar */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-[90%] max-w-md bg-white/90 backdrop-blur-md border border-slate-200 p-2 rounded-2xl shadow-xl flex items-center justify-between z-30">
        <div className="px-4 text-xs font-medium text-slate-500">
            {completedLocations} / {locations.length} Done
        </div>
        <button 
            onClick={finishInspection}
            disabled={completedLocations === 0}
            className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all ${
                completedLocations > 0 
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:shadow-indigo-500/30 active:scale-95' 
                : 'bg-slate-300 cursor-not-allowed'
            }`}
        >
            Review & Sign <i className="fa-solid fa-arrow-right ml-2"></i>
        </button>
      </div>
    </div>
  );

  const renderInspection = () => {
    if (!activeLocation) return null;
    const locProgress = activeLocation.devices.filter(d => d.value !== '').length;
    
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 pb-32">
        <button 
            onClick={() => setView(AppView.DASHBOARD)} 
            className="group flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 transition-colors text-sm font-medium"
        >
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-indigo-300">
                <i className="fa-solid fa-arrow-left"></i>
            </div>
            Back to Dashboard
        </button>

        <header className="mb-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-bold text-slate-900">{activeLocation.name}</h2>
                <div className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-1 rounded border border-indigo-100">
                    ID: {activeLocation.id}
                </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-emerald-600 mt-2 bg-emerald-50 inline-flex px-3 py-1 rounded-full border border-emerald-100">
                <i className="fa-solid fa-satellite-dish"></i>
                <span className="font-mono text-xs">GPS: {activeLocation.lat.toFixed(4)}, {activeLocation.lng.toFixed(4)}</span>
            </div>
        </header>

        <div className="space-y-4">
            {activeLocation.devices.map(device => (
                <DeviceCheck 
                    key={device.id} 
                    device={device} 
                    onUpdate={(d) => updateDevice(activeLocation.id, d)} 
                />
            ))}
        </div>

        {/* Floating Complete Bar */}
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-[90%] max-w-md bg-white/90 backdrop-blur-md border border-slate-200 p-2 rounded-2xl shadow-xl flex items-center justify-between z-30">
             <div className="flex flex-col px-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Progress</span>
                <span className="text-sm font-bold text-slate-800">{locProgress} / {activeLocation.devices.length}</span>
             </div>
             <button 
                onClick={() => completeLocation(activeLocation.id)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
            >
                Complete <i className="fa-solid fa-check ml-2"></i>
            </button>
        </div>
      </div>
    );
  };

  const renderReview = () => (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-32">
        <button onClick={() => setView(AppView.DASHBOARD)} className="text-slate-500 hover:text-indigo-600 mb-6 flex items-center gap-2 text-sm font-medium">
            <i className="fa-solid fa-arrow-left"></i> Back to Dashboard
        </button>

        <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white shadow-xl shadow-indigo-500/30">
                <i className="fa-solid fa-file-signature text-2xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Final Review</h1>
            <p className="text-slate-500">Sign off to generate the inspection report</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Session Summary</h3>
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <p className="text-xs text-slate-500 mb-1">Total Locations</p>
                    <p className="font-mono text-xl text-slate-800 font-medium">{completedLocations} <span className="text-slate-300">/</span> {locations.length}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-500 mb-1">Total Devices</p>
                    <p className="font-mono text-xl text-slate-800 font-medium">{locations.reduce((acc, l) => acc + l.devices.length, 0)}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-500 mb-1">Start Time</p>
                    <p className="font-mono text-sm text-slate-700">{new Date(startTime).toLocaleTimeString()}</p>
                </div>
                 <div>
                    <p className="text-xs text-slate-500 mb-1">End Time</p>
                    <p className="font-mono text-sm text-slate-700">Now</p>
                </div>
            </div>
        </div>

        <div className="space-y-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Inspector Name</label>
                    <input 
                        type="text" 
                        value={inspectorName} 
                        onChange={(e) => setInspectorName(e.target.value)}
                        className="w-full p-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Supervisor Name</label>
                    <input 
                        type="text" 
                        value={supervisorName} 
                        onChange={(e) => setSupervisorName(e.target.value)}
                        className="w-full p-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                    />
                </div>
            </div>

            <SignaturePad label="Inspector Signature" onSave={setInspectorSig} />
            <SignaturePad label="Supervisor Signature" onSave={setSupervisorSig} />
        </div>

        {generatedPdfUrl ? (
             <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-8 text-center animation-fade-in">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fa-solid fa-check text-xl"></i>
                </div>
                <h3 className="text-lg font-bold text-emerald-900 mb-1">Report Generated Successfully</h3>
                <p className="text-emerald-700/70 text-sm mb-6">Your inspection report is ready for distribution.</p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <a href={generatedPdfUrl} download="inspection_report.pdf" className="bg-white text-emerald-600 border border-emerald-200 px-6 py-3 rounded-lg font-bold hover:bg-emerald-50 transition-colors shadow-sm flex items-center justify-center gap-2">
                        <i className="fa-solid fa-download"></i> Download PDF
                    </a>
                    <button onClick={sendEmail} className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2">
                        <i className="fa-solid fa-envelope"></i> Send Email
                    </button>
                </div>
             </div>
        ) : (
            <button 
                onClick={handleGenerateReport}
                disabled={!inspectorSig || !supervisorSig}
                className={`w-full py-4 rounded-xl font-bold text-white text-lg transition-all ${
                    inspectorSig && supervisorSig 
                    ? 'bg-slate-900 hover:bg-indigo-600 shadow-xl shadow-slate-900/20 hover:shadow-indigo-600/30' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
            >
                Generate Final Report
            </button>
        )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        {view === AppView.DASHBOARD && renderDashboard()}
        {view === AppView.INSPECTION && renderInspection()}
        {view === AppView.REVIEW && renderReview()}
    </div>
  );
}

export default App;