import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Converts OKLCH and OKLAB colors inside CSS color value strings into standard rgb/rgba strings.
 * This acts as a polyfill/helper for canvas libraries that don't support modern color formats.
 */
function convertModernColorsToRgb(colorStr) {
  if (typeof colorStr !== 'string') return colorStr;
  if (!colorStr.includes('oklch') && !colorStr.includes('oklab')) {
    return colorStr;
  }

  let output = colorStr;

  // 1. Process OKLCH colors
  const oklchMatches = colorStr.match(/oklch\([^)]+\)/gi);
  if (oklchMatches) {
    for (const match of oklchMatches) {
      const parsed = parseAndConvertColor(match, 'oklch');
      if (parsed) {
        output = output.replace(match, parsed);
      }
    }
  }

  // 2. Process OKLAB colors
  const oklabMatches = output.match(/oklab\([^)]+\)/gi);
  if (oklabMatches) {
    for (const match of oklabMatches) {
      const parsed = parseAndConvertColor(match, 'oklab');
      if (parsed) {
        output = output.replace(match, parsed);
      }
    }
  }

  return output;
}

function parseAndConvertColor(matchStr, type) {
  const matchContent = matchStr.match(new RegExp(`${type}\\(([^)]+)\\)`, 'i'));
  if (!matchContent) return null;

  const parts = matchContent[1].trim().split(/\s+/);
  if (parts.length < 3) return null;

  const l = parseFloat(parts[0]);
  const coord1 = parseFloat(parts[1]); // Chroma for oklch, a for oklab
  let coord2Str = parts[2];           // Hue for oklch, b for oklab
  let coord2 = parseFloat(coord2Str);

  if (type === 'oklch') {
    if (coord2Str.endsWith('deg')) {
      coord2 = parseFloat(coord2Str);
    } else if (coord2Str.endsWith('rad')) {
      coord2 = parseFloat(coord2Str) * (180 / Math.PI);
    }
  }

  let alpha = 1;
  const slashIdx = parts.indexOf('/');
  if (slashIdx !== -1 && parts[slashIdx + 1]) {
    alpha = parseFloat(parts[slashIdx + 1]);
  } else if (parts[3] && parts[3].startsWith('/')) {
    alpha = parseFloat(parts[3].substring(1));
  } else {
    const lastPart = parts[2];
    const splitLast = lastPart.split('/');
    if (splitLast.length === 2) {
      coord2 = parseFloat(splitLast[0]);
      alpha = parseFloat(splitLast[1]);
    }
  }

  if (isNaN(l) || isNaN(coord1) || isNaN(coord2)) return null;

  let a, b;
  if (type === 'oklch') {
    a = coord1 * Math.cos(coord2 * Math.PI / 180);
    b = coord1 * Math.sin(coord2 * Math.PI / 180);
  } else {
    a = coord1;
    b = coord2;
  }

  // OKLAB to LMS
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855480 * b;

  const l_3 = l_ * l_ * l_;
  const m_3 = m_ * m_ * m_;
  const s_3 = s_ * s_ * s_;

  // LMS to linear sRGB
  const r = +4.0767416621 * l_3 - 3.3077115913 * m_3 + 0.2309699292 * s_3;
  const g = -1.2684380046 * l_3 + 2.6097574011 * m_3 - 0.3413193965 * s_3;
  const b_ = -0.0041960863 * l_3 - 0.7034186147 * m_3 + 1.7076174910 * s_3;

  const fn = (x) => {
    return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  };

  const R = Math.round(Math.max(0, Math.min(1, fn(r))) * 255);
  const G = Math.round(Math.max(0, Math.min(1, fn(g))) * 255);
  const B = Math.round(Math.max(0, Math.min(1, fn(b_))) * 255);

  const parsedAlpha = isNaN(alpha) ? 1 : alpha;
  return parsedAlpha === 1 
    ? `rgb(${R}, ${G}, ${B})` 
    : `rgba(${R}, ${G}, ${B}, ${parsedAlpha})`;
}

/**
 * Capture an HTML element by ID and export it as a multi-page PDF document
 * @param {string} elementId - The ID of the container element to print
 * @param {string} filename - Output name of the PDF file
 * @param {function} setLoading - Optional callback to show/hide loading spinner
 */
export const exportItineraryToPDF = async (elementId, filename = 'SmartTrip-Itinerary.pdf', setLoading = () => {}) => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with ID "${elementId}" not found.`);
    return;
  }

  setLoading(true);

  // Monkeypatch getComputedStyle to replace CSS oklch/oklab colors with standard rgb values for html2canvas
  const originalGetComputedStyle = window.getComputedStyle;
  window.getComputedStyle = function(el, pseudoEl) {
    const style = originalGetComputedStyle(el, pseudoEl);
    return new Proxy(style, {
      get(target, prop) {
        const val = target[prop];
        if (typeof val === 'string' && (val.includes('oklch') || val.includes('oklab'))) {
          return convertModernColorsToRgb(val);
        }
        if (typeof val === 'function') {
          return val.bind(target);
        }
        return val;
      }
    });
  };

  try {
    // Wait a brief moment to ensure Map tiles and charts are fully loaded
    await new Promise(resolve => setTimeout(resolve, 800));

    // Capture canvas
    const canvas = await html2canvas(element, {
      scale: 1.5, // High resolution scaling
      useCORS: true, // Allow cross-origin images (like OpenStreetMap tiles)
      allowTaint: false,
      logging: false,
      scrollX: 0,
      scrollY: -window.scrollY, // Correct offset if scrolled
      windowWidth: document.documentElement.offsetWidth,
      windowHeight: document.documentElement.offsetHeight,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    // Scale image to fit A4 width
    const imgWidth = pdfWidth;
    const imgHeight = (canvasHeight * pdfWidth) / canvasWidth;
    
    let heightLeft = imgHeight;
    let position = 0;

    // Add first page
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, '', 'FAST');
    heightLeft -= pdfHeight;

    // Add subsequent pages if content overflows A4 height
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, '', 'FAST');
      heightLeft -= pdfHeight;
    }

    pdf.save(filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
  } finally {
    // Restore original getComputedStyle immediately after canvas generation
    window.getComputedStyle = originalGetComputedStyle;
    setLoading(false);
  }
};

