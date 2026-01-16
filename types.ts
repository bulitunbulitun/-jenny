
export interface WatermarkConfig {
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  location: string;
}

export interface ProcessedImage {
  id: string;
  originalName: string;
  processedUrl: string;
  timestamp: string;
}

export const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
