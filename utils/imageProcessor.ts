
import { WatermarkConfig, WEEKDAYS } from '../types';

/**
 * Draws the watermark on a canvas and returns a high-quality data URL
 */
export async function applyWatermark(
  imageFile: File,
  config: WatermarkConfig,
  randomMinute: number
): Promise<{ url: string; timestamp: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('Could not get canvas context');

      // Use the source image's full resolution for maximum clarity
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original image with high quality smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0);

      // Prepare date/time
      const [year, month, day] = config.date.split('-').map(Number);
      const [hour, startMin] = config.startTime.split(':').map(Number);
      
      const dateObj = new Date(year, month - 1, day, hour, randomMinute);
      const displayHour = String(dateObj.getHours()).padStart(2, '0');
      const displayMin = String(dateObj.getMinutes()).padStart(2, '0');
      const timeStr = `${displayHour}:${displayMin}`;
      const weekdayStr = WEEKDAYS[dateObj.getDay()];
      const fullDateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${weekdayStr}`;

      // Font Configuration - Using a robust stack for Chinese/English clarity
      const fontStack = '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
      
      // Calculate dynamic sizes based on image dimensions
      // The "Time" is usually about 8-10% of the image height
      const timeFontSize = Math.round(canvas.height * 0.08);
      const metaFontSize = Math.round(timeFontSize * 0.28);
      const logoFontSize = Math.round(timeFontSize * 0.22);
      
      // Shadow style for maximum readability on any background
      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = Math.max(2, Math.round(timeFontSize * 0.08));
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = 'white';

      // 1. Draw Large Time Text (HH:mm)
      ctx.font = `bold ${timeFontSize}px ${fontStack}`;
      ctx.textAlign = 'center';
      const timeY = canvas.height * 0.82;
      ctx.fillText(timeStr, canvas.width / 2, timeY);

      // 2. Draw Date and Location line
      // Reset shadow for small text slightly
      ctx.shadowBlur = Math.max(1, Math.round(metaFontSize * 0.1));
      ctx.font = `500 ${metaFontSize}px ${fontStack}`;
      
      const dateY = timeY + metaFontSize * 1.5;
      const locationY = dateY + metaFontSize * 1.4;

      // Date Line
      ctx.fillText(fullDateStr, canvas.width / 2, dateY);
      
      // Location Line with Icon
      const locationText = `📍 ${config.location || '未知位置'}`;
      ctx.fillText(locationText, canvas.width / 2, locationY);

      // 3. Draw Brand Branding ("水印相机" style)
      // Positioned at the bottom right with a small padding
      ctx.textAlign = 'right';
      ctx.font = `${logoFontSize}px ${fontStack}`;
      const padding = Math.round(canvas.width * 0.03);
      const logoX = canvas.width - padding;
      const logoY = canvas.height - padding;

      // Re-draw the "camera" icon part
      const iconSize = logoFontSize * 0.8;
      const iconX = logoX - ctx.measureText("水印相机").width - iconSize - 8;
      const iconY = logoY - iconSize + 2;

      ctx.fillText("水印相机", logoX, logoY);

      // Draw simple camera icon next to text
      ctx.lineWidth = Math.max(1, Math.round(iconSize * 0.1));
      ctx.strokeStyle = 'white';
      ctx.strokeRect(iconX, iconY, iconSize, iconSize * 0.7);
      ctx.beginPath();
      ctx.arc(iconX + iconSize / 2, iconY + (iconSize * 0.7) / 2, iconSize / 4, 0, Math.PI * 2);
      ctx.stroke();
      // Shutter button on top
      ctx.strokeRect(iconX + iconSize * 0.2, iconY - 2, iconSize * 0.2, 2);

      // Export as high-quality JPEG
      resolve({
        url: canvas.toDataURL('image/jpeg', 0.95), // 0.95 balance between file size and high clarity
        timestamp: timeStr
      });
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(imageFile);
  });
}
