import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { Download, ZoomIn, ZoomOut } from 'lucide-react';

// Set PDF.js Worker dynamically via Vite asset URL loader
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface EPaperViewerProps {
  pdfUrl: string;
  dateStr: string;
  t: any;
  lang: string;
}

export const EPaperViewer: React.FC<EPaperViewerProps> = ({ pdfUrl, dateStr, t, lang }) => {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1.5);

  // Keep ref to translation error message to avoid re-triggering PDF loading on language toggle
  const pdfLoadErrorRef = useRef(t.pdfLoadError);
  useEffect(() => {
    pdfLoadErrorRef.current = t.pdfLoadError;
  }, [t.pdfLoadError]);

  // Load PDF Document when URL changes
  useEffect(() => {
    setLoading(true);
    setError(null);
    setPdfDoc(null);
    
    let isCancelled = false;

    const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
    loadingTask.promise.then(
      (pdf) => {
        if (!isCancelled) {
          setPdfDoc(pdf);
          setNumPages(pdf.numPages);
          setLoading(false);
        }
      },
      (err) => {
        if (!isCancelled) {
          console.error('Error loading PDF:', err);
          setError(pdfLoadErrorRef.current || 'Failed to load PDF file. Please verify it exists.');
          setLoading(false);
        }
      }
    );

    // Cancel loading task if component unmounts or URL changes
    return () => {
      isCancelled = true;
      loadingTask.destroy();
    };
  }, [pdfUrl]);

  // Handle PDF Download
  const handleDownloadPDF = () => {
    if (!pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = pdfUrl.split('/').pop() || 'newspaper.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 1.0));

  const [formattedDate, setFormattedDate] = useState('');
  useEffect(() => {
    if (dateStr) {
      const [year, month, day] = dateStr.split('-');
      
      // Handle Month translations manually for Hindi
      let monthName = '';
      if (t.months) {
        const monthIndex = Number(month) - 1;
        monthName = t.months[monthIndex] || month;
        setFormattedDate(`${day} ${monthName} ${year}`);
      } else {
        const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
        monthName = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
        setFormattedDate(monthName);
      }
    }
  }, [dateStr, t]);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>{t.loadingEPaper || 'Loading e-Paper Edition...'}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <FileTextIcon className="empty-icon" size={48} />
        <h4 className="empty-title">{t.editionUnavailable || 'Edition Unavailable'}</h4>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="epaper-section">
      {/* Dynamic Dashboard Controls Toolbar */}
      <div className="viewer-controls-bar">
        <div className="controls-title-container">
          <h3 className="controls-title">
            {lang === 'hi' ? 'राजस्थान लाइव - दैनिक ई-संस्करण' : 'Rajasthan Live - Daily E-Edition'}
          </h3>
          <span className="controls-subtitle">
            Rajasthan Live • {formattedDate} ({numPages} {lang === 'hi' ? 'पृष्ठ' : 'Pages'})
          </span>
        </div>
        
        <div className="controls-actions">
          <div className="control-group">
            <button 
              className="control-btn" 
              onClick={handleZoomOut} 
              disabled={zoom <= 1.0}
              title={t.zoomOut || 'Zoom Out'}
            >
              <ZoomOut size={16} />
            </button>
            <span className="zoom-indicator">{Math.round(zoom * 100)}%</span>
            <button 
              className="control-btn" 
              onClick={handleZoomIn} 
              disabled={zoom >= 3.0}
              title={t.zoomIn || 'Zoom In'}
            >
              <ZoomIn size={16} />
            </button>
          </div>

          <button className="download-full-btn" onClick={handleDownloadPDF}>
            <Download size={18} />
            {t.downloadFull || 'Download Full PDF'}
          </button>
        </div>
      </div>

      {/* Pages stream container */}
      <div className="pages-stream-container">
        <div 
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '2.5rem',
            width: `calc(var(--page-base-width) * ${zoom})`,
            margin: '0 auto',
            transition: 'width 0.2s ease-out'
          }}
        >
          {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => {
            const pageLabel = t.pageOf 
              ? t.pageOf.replace('{page}', String(pageNum)).replace('{total}', String(numPages)) 
              : `Page ${pageNum} of ${numPages}`;

            return (
              <div 
                key={`viewer-page-${pageNum}`}
                id={`page-container-${pageNum}`}
                className="stream-page-card"
              >
                {/* Top Page Number Header */}
                <div className="modal-page-header">
                  <span>{pageLabel}</span>
                  <span className="modal-page-brand">Rajasthan Live</span>
                </div>

                {/* Canvas Page Render */}
                <div style={{ position: 'relative', width: '100%', backgroundColor: '#ffffff' }}>
                  <ModalCanvasRenderer pdfDoc={pdfDoc} pageNumber={pageNum} t={t} />
                </div>

                {/* Bottom Page Number Footer */}
                <div className="modal-page-footer">
                  <span>{pageLabel}</span>
                  <span className="modal-page-brand">Rajasthan Live</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Fallback Icon component for Error View
const FileTextIcon: React.FC<{ className?: string; size?: number }> = ({ className, size = 24 }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
    <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
    <path d="M10 9H8"/>
    <path d="M16 13H8"/>
    <path d="M16 17H8"/>
  </svg>
);

/* --- child component: Modal Large Page Canvas Renderer --- */
interface ModalCanvasRendererProps {
  pdfDoc: any;
  pageNumber: number;
  t: any;
}

const ModalCanvasRenderer: React.FC<ModalCanvasRendererProps> = ({ pdfDoc, pageNumber, t }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pdfDoc || !pageNumber) return;

    setLoading(true);
    let isCancelled = false;

    pdfDoc.getPage(pageNumber).then((page: any) => {
      if (isCancelled || !canvasRef.current) return;

      const viewport = page.getViewport({ scale: 1.8 }); // Render at 1.8x scale for crisp reading view
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const renderTask = page.render(renderContext);
      renderTaskRef.current = renderTask;

      renderTask.promise.then(
        () => {
          if (!isCancelled) {
            setLoading(false);
          }
        },
        (err: any) => {
          if (err.name !== 'RenderingCancelledException') {
            console.error('Modal render error:', err);
          }
        }
      );
    });

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [pdfDoc, pageNumber]);

  return (
    <>
      {loading && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          color: '#ffffff', fontSize: '1rem', background: 'rgba(0,0,0,0.7)',
          padding: '1rem 2rem', borderRadius: '8px', zIndex: 5
        }}>
          {t.renderingHigh || 'Rendering page in high resolution...'}
        </div>
      )}
      <canvas ref={canvasRef} className="modal-canvas" />
    </>
  );
};
