
import React, { useState, useCallback } from 'react';
import { Camera, Upload, Download, Trash2, Calendar, Clock, MapPin, CheckCircle2, Loader2, Image as ImageIcon } from 'lucide-react';
import { WatermarkConfig, ProcessedImage } from './types';
import { applyWatermark } from './utils/imageProcessor';

const App: React.FC = () => {
  const [config, setConfig] = useState<WatermarkConfig>({
    date: new Date().toISOString().split('T')[0],
    startTime: '12:00',
    location: '广州市 · 天河区'
  });

  const [files, setFiles] = useState<File[]>([]);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const processAll = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    const results: ProcessedImage[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        // 为每张图片生成指定1小时内的随机分钟
        const randomMinute = Math.floor(Math.random() * 60);
        const { url, timestamp } = await applyWatermark(files[i], config, randomMinute);
        results.push({
          id: Math.random().toString(36).substr(2, 9),
          originalName: files[i].name,
          processedUrl: url,
          timestamp
        });
      }
      setProcessedImages(results);
    } catch (err) {
      console.error("Processing error:", err);
      alert("处理图片时出错，请确保图片格式正确。");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAll = useCallback(() => {
    processedImages.forEach((img, idx) => {
      const link = document.createElement('a');
      link.href = img.processedUrl;
      link.download = `水印_${img.timestamp.replace(':', '')}_${img.originalName}`;
      document.body.appendChild(link);
      // 设置微小延迟避免浏览器拦截连续下载
      setTimeout(() => {
        link.click();
        document.body.removeChild(link);
      }, idx * 150);
    });
  }, [processedImages]);

  const reset = () => {
    setFiles([]);
    setProcessedImages([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
              <Camera className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800">高清水印相机模板</h1>
          </div>
          <button 
            onClick={reset}
            className="text-sm font-semibold text-slate-400 hover:text-red-500 transition-colors px-3 py-1 rounded-lg hover:bg-red-50"
          >
            重置队列
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Config Column */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500" /> 水印信息配置
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" /> 固定日期
                  </label>
                  <input 
                    type="date" 
                    value={config.date}
                    onChange={(e) => setConfig({...config, date: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" /> 随机时间起点
                  </label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="time" 
                      value={config.startTime}
                      onChange={(e) => setConfig({...config, startTime: e.target.value})}
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-800"
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400 bg-slate-50 p-2 rounded-lg border border-slate-100 italic">
                    💡 起点设为 {config.startTime}，程序将自动为每张照片生成该小时内的随机分钟。
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" /> 地理位置
                  </label>
                  <input 
                    type="text" 
                    placeholder="例如：北京市 · 朝阳区"
                    value={config.location}
                    onChange={(e) => setConfig({...config, location: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-800"
                  />
                </div>
              </div>
            </section>

            <div className="bg-slate-800 p-6 rounded-3xl shadow-xl text-white">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <Camera className="w-5 h-5 text-blue-400" /> 模板优化说明
              </h3>
              <ul className="text-xs text-slate-300 space-y-3">
                <li className="flex gap-2">
                  <span className="text-blue-400 font-bold">●</span>
                  <span><strong>高清渲染：</strong> 输出采用 0.95 高保真采样，文字清晰。</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400 font-bold">●</span>
                  <span><strong>比例校准：</strong> 字体大小根据图片长宽比动态计算，完美适配。</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Area */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Upload Area */}
            <div className={`relative group border-2 border-dashed rounded-[2rem] p-12 transition-all ${files.length > 0 ? 'border-blue-200 bg-blue-50/20' : 'border-slate-300 bg-white hover:border-blue-500 hover:shadow-xl hover:shadow-blue-50'}`}>
              <input 
                type="file" 
                multiple 
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              />
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform duration-300 shadow-inner">
                  <Upload className="w-10 h-10" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-800">批量上传原图</p>
                  <p className="text-sm text-slate-400 mt-1">支持多张上传 · 合成后可点击下载</p>
                </div>
              </div>
            </div>

            {/* List and Actions */}
            {files.length > 0 && processedImages.length === 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded-md">
                      {files.length}
                    </span>
                    <h3 className="font-bold text-slate-800">准备就绪</h3>
                  </div>
                  <button 
                    disabled={isProcessing}
                    onClick={processAll}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200 active:scale-95"
                  >
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                    一键高清合成
                  </button>
                </div>
                <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100 px-2">
                  {files.map((file, idx) => (
                    <div key={idx} className="px-4 py-3 flex items-center justify-between hover:bg-slate-50/80 transition-colors rounded-xl mx-2 my-1">
                      <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex-shrink-0 flex items-center justify-center text-slate-400 overflow-hidden border border-slate-200">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-700 truncate max-w-[200px]">{file.name}</span>
                          <span className="text-[10px] text-slate-400 uppercase">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                      </div>
                      <button onClick={() => removeFile(idx)} className="text-slate-300 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Results Grid */}
            {processedImages.length > 0 && (
              <div className="space-y-6 animate-in fade-in duration-700">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                    <h3 className="font-bold text-slate-800 text-xl">生成结果 ({processedImages.length})</h3>
                  </div>
                  <button 
                    onClick={downloadAll}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-200 active:scale-95"
                  >
                    <Download className="w-5 h-5" />
                    下载全部高清图片
                  </button>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  {processedImages.map((img) => (
                    <div key={img.id} className="group relative aspect-[3/4] rounded-3xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xl shadow-slate-200/50">
                      <img 
                        src={img.processedUrl} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        alt="Watermarked"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[2px]">
                        <a 
                          href={img.processedUrl} 
                          download={`水印_${img.timestamp}_${img.originalName}`}
                          className="bg-white p-4 rounded-full hover:scale-110 transition-transform text-slate-900 shadow-2xl"
                        >
                          <Download className="w-6 h-6" />
                        </a>
                      </div>
                      <div className="absolute bottom-4 left-4 right-4 p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-white flex flex-col gap-1">
                         <div className="flex justify-between items-center">
                            <span className="text-[10px] font-medium opacity-70 truncate max-w-[120px]">{img.originalName}</span>
                            <span className="text-xs font-black tracking-tighter bg-blue-500 px-1.5 py-0.5 rounded">{img.timestamp}</span>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating Action Bar Mobile */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] z-40">
         {files.length > 0 && processedImages.length === 0 && !isProcessing && (
            <button 
              onClick={processAll}
              className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-bold shadow-2xl shadow-blue-300 flex items-center justify-center gap-3 active:scale-95 transition-transform"
            >
              <ImageIcon className="w-6 h-6" />
              立即合成 ({files.length})
            </button>
         )}
         {processedImages.length > 0 && (
            <button 
              onClick={downloadAll}
              className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-bold shadow-2xl shadow-emerald-300 flex items-center justify-center gap-3 active:scale-95 transition-transform"
            >
              <Download className="w-6 h-6" />
              下载全部生成图片
            </button>
         )}
      </div>
    </div>
  );
};

export default App;
