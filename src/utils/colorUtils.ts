export const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
};

// Helper: HSL to Hex
const hslToHex = (h: number, s: number, l: number): string => {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

export const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

export const generateRandomPalette = (count: number = 5): string[] => {
  const strategies = ['analogous', 'monochromatic', 'complementary', 'triadic', 'compound'];
  const strategy = strategies[Math.floor(Math.random() * strategies.length)];
  
  const baseHue = Math.floor(Math.random() * 360);
  const colors: string[] = [];

  for (let i = 0; i < count; i++) {
    let h = baseHue;
    let s = 70 + Math.random() * 20; // 70-90% Saturation (Vibrant)
    let l = 45 + Math.random() * 15; // 45-60% Lightness (Balanced)

    switch (strategy) {
      case 'monochromatic':
        // Same hue, wide range of lightness and saturation
        h = baseHue + (Math.random() * 10 - 5);
        s = 40 + Math.random() * 60;
        l = 15 + ((i + 0.5) / count) * 70; // 15% to 85% lightness spread
        break;
      
      case 'analogous':
        // Neighboring hues
        h = (baseHue + (i * 30) - 30) % 360;
        break;

      case 'complementary':
         // Two opposing colors
         // Distribute: 3 base, 2 complement or vice versa
         if (i % 2 === 1) {
             h = (baseHue + 180 + (Math.random() * 20 - 10)) % 360;
         } else {
             h = (baseHue + (Math.random() * 20 - 10)) % 360;
         }
         break;
         
      case 'triadic':
         // Three colors equidistant
         const triOffset = (i % 3) * 120;
         h = (baseHue + triOffset + (Math.random() * 20 - 10)) % 360;
         break;

      case 'compound':
         // Analogous + Complementary accent
         if (i < 3) {
             h = (baseHue + (i * 20)) % 360; // Close colors
         } else {
             h = (baseHue + 180 + (Math.random() * 20 - 10)) % 360; // Contrast
         }
         break;
    }

    if (h < 0) h += 360;
    
    colors.push(hslToHex(h, s, l));
  }

  return colors;
};

export const PRESET_PALETTES = [
  ['#ff9a9e', '#fad0c4', '#ffd1ff', '#a18cd1', '#fbc2eb'], // Cotton Candy
  ['#2E3192', '#1BFFFF', '#D4145A', '#FBB03B', '#8E44AD'], // Cyberpunk
  ['#009245', '#FCEE21', '#662D8C', '#ED1E79', '#00A8C5'], // Tropical
  ['#D3CCE3', '#E9E4F0', '#2C3E50', '#4CA1AF', '#000000'], // Slate
  ['#FF416C', '#FF4B2B', '#FFB75E', '#ED213A', '#93291E'], // Sunset
];
