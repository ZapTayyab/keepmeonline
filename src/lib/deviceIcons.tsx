import {
  Wifi,
  Router,
  Laptop,
  Monitor,
  Lightbulb,
  Fan,
  Smartphone,
  Tv,
  Speaker,
  Camera,
  Plug,
  type LucideIcon,
} from 'lucide-react';

export function getDeviceIcon(name: string): LucideIcon {
  const lower = name.toLowerCase();
  if (lower.includes('wi-fi') || lower.includes('wifi') || lower.includes('mesh')) return Wifi;
  if (lower.includes('router') || lower.includes('modem') || lower.includes('ont') || lower.includes('onu')) {
    return Router;
  }
  if (lower.includes('laptop') || lower.includes('macbook') || lower.includes('notebook')) return Laptop;
  if (lower.includes('monitor') || lower.includes('screen') || lower.includes('display')) return Monitor;
  if (lower.includes('light') || lower.includes('lamp') || lower.includes('led') || lower.includes('bulb')) {
    return Lightbulb;
  }
  if (lower.includes('fan') || lower.includes('cooler')) return Fan;
  if (lower.includes('phone') || lower.includes('mobile') || lower.includes('tablet') || lower.includes('charger')) {
    return Smartphone;
  }
  if (lower.includes('tv') || lower.includes('television')) return Tv;
  if (lower.includes('speaker') || lower.includes('radio') || lower.includes('audio')) return Speaker;
  if (lower.includes('camera') || lower.includes('cctv')) return Camera;
  return Plug;
}
