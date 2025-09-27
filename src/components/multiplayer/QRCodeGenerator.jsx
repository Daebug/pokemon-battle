import { useState, useEffect } from 'react';

const QRCodeGenerator = ({ value }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const generateQRCode = async () => {
      if (!value) return;
      
      try {
        setLoading(true);
        
        // Import QRCode library dynamically
        const QRCode = (await import('qrcode')).default;
        
        // Generate QR code as data URL
        const url = await QRCode.toDataURL(value, {
          errorCorrectionLevel: 'M',
          margin: 2,
          color: {
            dark: '#3B82F6',  // Blue foreground
            light: '#FFFFFF'  // White background
          }
        });
        
        setQrCodeUrl(url);
        setLoading(false);
      } catch (err) {
        console.error('Error generating QR code:', err);
        setError('Failed to generate QR code');
        setLoading(false);
      }
    };

    generateQRCode();
  }, [value]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32 bg-gray-700 rounded-lg">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-32 bg-gray-700 rounded-lg">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="bg-white p-2 rounded-lg shadow-lg">
        <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32" />
      </div>
      <p className="text-gray-300 text-sm mt-2">Scan with camera to join</p>
    </div>
  );
};

export default QRCodeGenerator;