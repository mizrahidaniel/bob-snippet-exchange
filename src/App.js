import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import './App.css';

function App() {
  const [mode, setMode] = useState('send'); // 'send' or 'receive'
  const [snippet, setSnippet] = useState('');
  const [connectionData, setConnectionData] = useState(null);
  const [receivedSnippet, setReceivedSnippet] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const qrScannerRef = useRef(null);

  // Generate connection data for QR code
  const generateConnectionData = () => {
    const data = {
      snippet,
      timestamp: Date.now(),
      id: Math.random().toString(36).substr(2, 9)
    };
    setConnectionData(JSON.stringify(data));
  };

  // Start QR scanner
  const startScanner = async () => {
    try {
      setScanning(true);
      const html5QrCode = new Html5Qrcode("qr-reader");
      qrScannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            setReceivedSnippet(data.snippet);
            stopScanner();
            setMode('send');
          } catch (e) {
            console.error('Invalid QR code data:', e);
          }
        },
        (errorMessage) => {
          // Ignore scan errors (continuous scanning)
        }
      );
    } catch (err) {
      console.error("Error starting scanner:", err);
      setScanning(false);
    }
  };

  // Stop QR scanner
  const stopScanner = () => {
    if (qrScannerRef.current) {
      qrScannerRef.current.stop().catch((err) => console.error("Error stopping scanner:", err));
      qrScannerRef.current = null;
    }
    setScanning(false);
  };

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (qrScannerRef.current) {
        qrScannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="App">
      <header>
        <h1>📱 Snippet Exchange</h1>
        <p>Share code via QR codes - no cloud, no login</p>
      </header>

      <div className="mode-selector">
        <button 
          className={mode === 'send' ? 'active' : ''} 
          onClick={() => { setMode('send'); stopScanner(); }}
        >
          📤 Send
        </button>
        <button 
          className={mode === 'receive' ? 'active' : ''} 
          onClick={() => setMode('receive')}
        >
          📥 Receive
        </button>
      </div>

      {mode === 'send' ? (
        <div className="send-mode">
          <textarea
            placeholder="Paste your code snippet here..."
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            rows={10}
          />
          <button 
            onClick={generateConnectionData}
            disabled={!snippet.trim()}
            className="generate-btn"
          >
            Generate QR Code
          </button>

          {connectionData && (
            <div className="qr-display">
              <h3>Scan this QR code:</h3>
              <div className="qr-code">
                <QRCodeSVG value={connectionData} size={256} level="M" />
              </div>
              <p className="hint">Use another device to scan and receive the snippet</p>
            </div>
          )}

          {receivedSnippet && (
            <div className="received-snippet">
              <h3>✅ Received Snippet:</h3>
              <pre>{receivedSnippet}</pre>
              <button onClick={() => copyToClipboard(receivedSnippet)}>
                📋 Copy to Clipboard
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="receive-mode">
          <h2>Scan QR Code</h2>
          {!scanning ? (
            <button onClick={startScanner} className="scan-btn">
              📷 Start Camera
            </button>
          ) : (
            <>
              <div id="qr-reader" ref={scannerRef}></div>
              <button onClick={stopScanner} className="stop-btn">
                ⏹️ Stop Scanning
              </button>
            </>
          )}

          {receivedSnippet && (
            <div className="received-snippet">
              <h3>✅ Received Snippet:</h3>
              <pre>{receivedSnippet}</pre>
              <button onClick={() => copyToClipboard(receivedSnippet)}>
                📋 Copy to Clipboard
              </button>
            </div>
          )}
        </div>
      )}

      <footer>
        <p>Built with React • No server required • Open source</p>
      </footer>
    </div>
  );
}

export default App;
