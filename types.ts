export interface ScanMeta {
  crop_identified: string;
  confidence_score: number;
  timestamp: string;
}

export interface Diagnosis {
  disease_name: string;
  symptoms_detected: string[];
  severity: 'Low' | 'Medium' | 'Critical' | 'Healthy';
}

export interface Protocol {
  source_paper: string;
  immediate_action: string;
  long_term_treatment: string;
  organic_treatment: string;
}

export interface UiHints {
  primary_color_hex: string;
  alert_message: string;
}

export interface AnalysisResult {
  status: 'success' | 'uncertain' | 'healthy' | 'error';
  scan_meta: ScanMeta;
  diagnosis: Diagnosis;
  protocol: Protocol;
  ui_hints: UiHints;
}

export type Screen = 'home' | 'camera' | 'result' | 'library' | 'assistant' | 'profile';

export interface WeatherData {
  location: string;
  temp: number;
  condition: string;
  wind: string;
  humidity: string;
  precip: string;
}