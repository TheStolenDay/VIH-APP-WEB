/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { FormDatos, OmittedFields } from '../types';

/**
 * Formats a date string (YYYY-MM-DD) into DD/MM/YYYY
 */
function formatFecha(fechaStr: string): string {
  if (!fechaStr) return '';
  const parts = fechaStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return fechaStr;
}

/**
 * Validates and extracts Chilean RUT details for the clave boxes.
 * Returns { bodyDigits: string[], dv: string }
 */
function getRutClaveDigits(rutStr: string): { bodyDigits: string[]; dv: string } {
  // Normalize: remove dots, hyphens, and spaces
  const clean = rutStr.replace(/[\.\s-]/g, '').toUpperCase();
  if (!clean) {
    return { bodyDigits: ['', '', '', ''], dv: '' };
  }
  
  const dv = clean.slice(-1);
  const body = clean.slice(0, -1);
  
  // We need the last 4 digits of the body
  const last4 = body.slice(-4).padStart(4, ' ');
  const bodyDigits = last4.split('');
  
  return { bodyDigits, dv };
}

/**
 * Generates the PDF using pdf-lib
 */
export async function generateVIHPdf(datos: FormDatos, omitted: OmittedFields): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  // A4 dimensions: 595.27 x 841.89 points
  const page = pdfDoc.addPage([595.27, 841.89]);
  const { width, height } = page.getSize();
  
  // Fonts
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const helveticaOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  
  // Colors
  const black = rgb(0, 0, 0);
  const grayDark = rgb(0.2, 0.2, 0.2);
  const grayLight = rgb(0.8, 0.8, 0.8);
  const blueOfficial = rgb(0.05, 0.23, 0.54); // Deep blue for Government
  const redOfficial = rgb(0.85, 0.12, 0.17);  // Red for Government
  const valueColor = rgb(0.07, 0.15, 0.53);    // Elegant dark-blue for filled data
  
  // Draw Government Banner (Top Left)
  // Left side blue & red rectangles
  page.drawRectangle({
    x: 50,
    y: 790,
    width: 25,
    height: 12,
    color: blueOfficial,
  });
  page.drawRectangle({
    x: 75,
    y: 790,
    width: 25,
    height: 12,
    color: redOfficial,
  });
  
  page.drawText('Servicio de', {
    x: 50,
    y: 778,
    size: 7,
    font: helveticaBold,
    color: grayDark,
  });
  page.drawText('Salud Tarapacá', {
    x: 50,
    y: 769,
    size: 7,
    font: helveticaBold,
    color: grayDark,
  });
  page.drawText('Ministerio de Salud', {
    x: 50,
    y: 759,
    size: 6,
    font: helvetica,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  // Draw Hospital Alto Hospicio Logo (Top Right)
  // Drawn using mathematically precise coordinates mapped from the SVG preview to match it pixel-for-pixel
  const logoCx = 500;
  const logoCy = 815;
  const scale = 0.7; // size scale multiplier
  
  // Colors defined by the original logo
  const logoBlack = rgb(0.11, 0.06, 0.10);
  const logoTerracotta = rgb(0.75, 0.23, 0.06);
  const logoOlive = rgb(0.52, 0.49, 0.02);
  const logoOrange = rgb(0.96, 0.60, 0.07);
  const logoPink = rgb(0.97, 0.00, 0.53);
  const logoYellow = rgb(0.98, 0.66, 0.09);

  // The 10 triangles defining the hospital logo (matching the SVG layout exactly)
  const logoTriangles = [
    // Top-Left Black (pointing down)
    { points: [[6, 0.68], [16, 0.68], [11, 9.34]], color: logoBlack },
    // Top-Right Terracotta (pointing down)
    { points: [[16, 0.68], [26, 0.68], [21, 9.34]], color: logoTerracotta },
    
    // Mid-Left-Upper Olive (pointing down)
    { points: [[1, 9.34], [11, 9.34], [6, 18]], color: logoOlive },
    // Center-Upper Orange (pointing down - flipped to meet lower vertex)
    { points: [[11, 9.34], [21, 9.34], [16, 18]], color: logoOrange },
    // Mid-Right-Upper Black (pointing down)
    { points: [[21, 9.34], [31, 9.34], [26, 18]], color: logoBlack },
    
    // Mid-Left-Lower Pink (pointing up)
    { points: [[1, 26.66], [11, 26.66], [6, 18]], color: logoPink },
    // Center-Lower Terracotta (pointing up - flipped to meet upper vertex)
    { points: [[11, 26.66], [21, 26.66], [16, 18]], color: logoTerracotta },
    // Mid-Right-Lower Yellow (pointing up)
    { points: [[21, 26.66], [31, 26.66], [26, 18]], color: logoYellow },
    
    // Bottom-Left Black (pointing up)
    { points: [[6, 35.32], [16, 35.32], [11, 26.66]], color: logoBlack },
    // Bottom-Right Pink (pointing up)
    { points: [[16, 35.32], [26, 35.32], [21, 26.66]], color: logoPink }
  ];

  // Draw each triangle using the relative SVG coordinate space, relying on pdf-lib's built-in 
  // SVG drawing logic to handle the Y-axis inversion, scaling, and translation accurately.
  for (const tri of logoTriangles) {
    const p1_x = tri.points[0][0];
    const p1_y = tri.points[0][1];
    
    const p2_x = tri.points[1][0];
    const p2_y = tri.points[1][1];
    
    const p3_x = tri.points[2][0];
    const p3_y = tri.points[2][1];
    
    const pathStr = `M ${p1_x.toFixed(2)} ${p1_y.toFixed(2)} L ${p2_x.toFixed(2)} ${p2_y.toFixed(2)} L ${p3_x.toFixed(2)} ${p3_y.toFixed(2)} Z`;
    
    page.drawSvgPath(pathStr, {
      x: logoCx - 16 * scale,
      y: logoCy,
      scale: scale,
      color: tri.color,
    });
  }
  
  const textHospital = 'Hospital';
  const widthHospital = helveticaBold.widthOfTextAtSize(textHospital, 7.5);
  page.drawText(textHospital, {
    x: logoCx - widthHospital / 2,
    y: 762,
    size: 7.5,
    font: helveticaBold,
    color: grayDark,
  });
  
  const textAlto = 'Alto Hospicio';
  const widthAlto = helveticaBold.widthOfTextAtSize(textAlto, 9);
  page.drawText(textAlto, {
    x: logoCx - widthAlto / 2,
    y: 750,
    size: 9,
    font: helveticaBold,
    color: grayDark,
  });
  
  // Main Title
  const titleText = 'SOLICITUD DE EXAMEN';
  const titleWidth = helveticaBold.widthOfTextAtSize(titleText, 14);
  page.drawText(titleText, {
    x: (width - titleWidth) / 2,
    y: 715,
    size: 14,
    font: helveticaBold,
    color: black,
  });
  
  // FIELD DRAWING HELPER
  const drawField = (
    label: string, 
    value: string, 
    isOmitted: boolean, 
    xLabel: number, 
    y: number, 
    xLineStart: number, 
    xLineEnd: number,
    fontSize: number = 9
  ) => {
    // Draw label
    page.drawText(label, {
      x: xLabel,
      y: y,
      size: fontSize,
      font: helveticaBold,
      color: black,
    });
    
    // Draw line
    page.drawLine({
      start: { x: xLineStart, y: y - 2 },
      end: { x: xLineEnd, y: y - 2 },
      thickness: 0.7,
      color: black,
    });
    
    // Draw value if not omitted
    if (!isOmitted && value) {
      const displayVal = value.toUpperCase();
      page.drawText(displayVal, {
        x: xLineStart + 4,
        y: y,
        size: fontSize,
        font: helvetica,
        color: valueColor,
      });
    } else if (isOmitted) {
      page.drawText('', {
        x: xLineStart + 4,
        y: y,
        size: fontSize - 1,
        font: helveticaOblique,
        color: rgb(0.6, 0.6, 0.6),
      });
    }
  };
  
  // Row 1 (y = 675): Procedencia & Motivo Examen
  drawField('Procedencia:', datos.procedencia, omitted.procedencia, 50, 675, 115, 295);
  drawField('Motivo del examen:', datos.motivoExamen, omitted.motivoExamen, 305, 675, 395, 545);
  
  // Row 2 (y = 645): Nombre Completo & Sexo
  const fullNombre = [datos.nombre, datos.apellido1, datos.apellido2]
    .filter(Boolean)
    .join(' ');
  const isNombreOmitted = omitted.nombre || omitted.apellido1 || omitted.apellido2;
  drawField('Nombre y Apellidos:', fullNombre, isNombreOmitted, 50, 645, 150, 435);
  
  // Sexo Radio Buttons
  page.drawText('Sexo: M', { x: 445, y: 645, size: 9, font: helveticaBold, color: black });
  // Box for M
  const boxMy = 643;
  page.drawRectangle({
    x: 485,
    y: boxMy,
    width: 10,
    height: 10,
    borderColor: black,
    borderWidth: 0.75,
  });
  if (datos.sexo === 'M') {
    page.drawText('X', { x: 487, y: 645, size: 8, font: helveticaBold, color: valueColor });
  }
  
  page.drawText('F', { x: 505, y: 645, size: 9, font: helveticaBold, color: black });
  // Box for F
  page.drawRectangle({
    x: 520,
    y: boxMy,
    width: 10,
    height: 10,
    borderColor: black,
    borderWidth: 0.75,
  });
  if (datos.sexo === 'F') {
    page.drawText('X', { x: 522, y: 645, size: 8, font: helveticaBold, color: valueColor });
  }
  
  // Row 3 (y = 615): R.U.T & Dirección
  drawField('R.U.T:', datos.rut, omitted.rut, 50, 615, 85, 245);
  drawField('Dirección:', datos.direccion, omitted.direccion, 255, 615, 305, 545);
  
  // Row 4 (y = 585): Código SUR-VIH & Folio SIGGES
  drawField('Código SUR-VIH:', datos.codigoSurVih, omitted.codigoSurVih, 50, 585, 135, 345);
  drawField('Folio SIGGES:', datos.folioSigges, omitted.folioSigges, 355, 585, 425, 545);
  
  // Row 5 (y = 555): Género, Nacionalidad & Etnia
  drawField('Género:', datos.genero, false, 50, 555, 92, 215);
  drawField('Nacionalidad:', datos.nacionalidad, omitted.nacionalidad, 225, 555, 295, 425);
  drawField('Etnia:', datos.etnia, false, 435, 555, 465, 545);
  
  // Row 6 (y = 525): Teléfono, Embarazada & Edad gestacional
  let phoneVal = '';
  if (datos.telefono && !omitted.telefono) {
    phoneVal = '+569' + datos.telefono;
  }
  drawField('Teléfono:', phoneVal, omitted.telefono, 50, 525, 95, 205);
  
  // Embarazada SI/NO Checkboxes
  page.drawText('Embarazada: SI', { x: 215, y: 525, size: 9, font: helveticaBold, color: black });
  page.drawRectangle({
    x: 295,
    y: 523,
    width: 10,
    height: 10,
    borderColor: black,
    borderWidth: 0.75,
  });
  if (datos.embarazada === 'SI') {
    page.drawText('X', { x: 297, y: 525, size: 8, font: helveticaBold, color: valueColor });
  }
  
  page.drawText('NO', { x: 315, y: 525, size: 9, font: helveticaBold, color: black });
  page.drawRectangle({
    x: 335,
    y: 523,
    width: 10,
    height: 10,
    borderColor: black,
    borderWidth: 0.75,
  });
  if (datos.embarazada === 'NO') {
    page.drawText('X', { x: 337, y: 525, size: 8, font: helveticaBold, color: valueColor });
  }
  
  // Edad Gestacional
  const gestationalValue = omitted.edadGestacional 
    ? '' 
    : (datos.embarazada === 'SI' ? datos.edadGestacional : '---');
  drawField('Edad gestacional', gestationalValue, omitted.edadGestacional, 355, 525, 438, 500);
  page.drawText('semanas', { x: 504, y: 525, size: 9, font: helveticaBold, color: black });
  
  // SECTION: CLAVE IDENTIFICATORIA
  const secTitle = 'CLAVE IDENTIFICATORIA';
  const secTitleWidth = helveticaBold.widthOfTextAtSize(secTitle, 11);
  page.drawText(secTitle, {
    x: (width - secTitleWidth) / 2,
    y: 490,
    size: 11,
    font: helveticaBold,
    color: black,
  });
  
  // Helper to draw multiple squares
  const drawSquareBoxes = (
    xStart: number,
    y: number,
    count: number,
    values: string[],
    labels: string[],
    labelOffsets: number[] = [],
    groupLabel: string,
    xGroupLabel: number,
    customSpacing?: number
  ) => {
    const boxSize = 18;
    const spacing = customSpacing !== undefined ? customSpacing : boxSize + 4;
    
    // Group Header Label
    page.drawText(groupLabel, {
      x: xGroupLabel,
      y: y + 25,
      size: 9,
      font: helveticaBold,
      color: grayDark,
    });
    
    for (let i = 0; i < count; i++) {
      const bx = xStart + i * spacing;
      // Draw Box
      page.drawRectangle({
        x: bx,
        y: y,
        width: boxSize,
        height: boxSize,
        borderColor: black,
        borderWidth: 1,
      });
      
      // Draw value
      if (values[i]) {
        const letter = values[i].toUpperCase();
        page.drawText(letter, {
          x: bx + 5,
          y: y + 4,
          size: 11,
          font: helveticaBold,
          color: valueColor,
        });
      }
      
      // Draw sublabel
      if (labels[i]) {
        const offset = labelOffsets[i] || 0;
        page.drawText(labels[i], {
          x: bx + offset,
          y: y - 10,
          size: 7.5,
          font: helvetica,
          color: grayDark,
        });
      }
    }
  };
  
  // Calculando Iniciales
  const iniNombre = datos.nombre && !omitted.nombre ? datos.nombre.trim().charAt(0) : '';
  const iniApe1 = datos.apellido1 && !omitted.apellido1 ? datos.apellido1.trim().charAt(0) : '';
  const iniApe2 = datos.apellido2 && !omitted.apellido2 && datos.apellido2.trim() ? datos.apellido2.trim().charAt(0) : '#';
  const inicialesVals = [iniNombre, iniApe1, iniApe2];
  
  drawSquareBoxes(
    55,
    440,
    3,
    inicialesVals,
    ['Nombre', '1er Apell.', '2do Apell.'],
    [-2, -8, -8],
    'Iniciales',
    55,
    42
  );
  
  // Calculando Fecha Nacimiento
  let nacDia = ['', ''];
  let nacMes = ['', ''];
  let nacAno = ['', ''];
  
  if (datos.fechaNacimiento) {
    const parts = datos.fechaNacimiento.split('-'); // YYYY-MM-DD
    if (parts.length === 3) {
      const d = parts[2].padStart(2, '0');
      const m = parts[1].padStart(2, '0');
      const y = parts[0].slice(-2).padStart(2, '0');
      nacDia = d.split('');
      nacMes = m.split('');
      nacAno = y.split('');
    }
  }
  
  const nacVals = [...nacDia, ...nacMes, ...nacAno];
  const nacLabels = ['', 'Día', '', 'Mes', '', 'Año'];
  const nacOffsets = [0, -4, 0, -4, 0, -4];
  
  drawSquareBoxes(
    205,
    440,
    6,
    nacVals,
    nacLabels,
    nacOffsets,
    'Fecha de nacimiento',
    240
  );
  
  // Calculando RUT
  const { bodyDigits, dv } = getRutClaveDigits(datos.rut);
  const rutVals = [...bodyDigits];
  
  // Draw RUT digits (4 last)
  drawSquareBoxes(
    400,
    440,
    4,
    rutVals,
    ['', '', '', ''],
    [],
    '4 últimos dígitos RUT',
    420
  );
  
  // Draw the hyphen and verification digit box
  page.drawText('-', {
    x: 488,
    y: 445,
    size: 14,
    font: helveticaBold,
    color: black,
  });
  
  page.drawRectangle({
    x: 505,
    y: 440,
    width: 18,
    height: 18,
    borderColor: black,
    borderWidth: 1,
  });
  
  if (dv) {
    page.drawText(dv.toUpperCase(), {
      x: 510,
      y: 444,
      size: 11,
      font: helveticaBold,
      color: valueColor,
    });
  }
  
  // Row 7 (y = 395): Fecha Solicitud & Profesional Solicitante
  const fSolicitudFormatted = formatFecha(datos.fechaSolicitud);
  drawField('Fecha de Solicitud:', fSolicitudFormatted, false, 50, 395, 140, 245);
  
  const profFullName = [datos.profesionalCargo, datos.profesionalNombre]
    .filter(Boolean)
    .join(' ');
  drawField('Profesional Solicitante:', profFullName, omitted.profesionalNombre, 255, 395, 365, 545);
  
  // Instructions list box
  const instructionsY = 370;
  const drawBullet = (text: string, y: number) => {
    page.drawText('-', { x: 55, y: y, size: 8.5, font: helveticaBold, color: black });
    page.drawText(text, { x: 65, y: y, size: 8.5, font: helvetica, color: black });
  };
  
  drawBullet('Use letra imprenta y clara, diferencia U de V.', instructionsY);
  drawBullet('No se aceptará muestras para VIH que no vengan sin esta solicitud o que tengan alguno de los campos vacíos.', instructionsY - 14);
  drawBullet('Género: femenino, masculino, transexual.', instructionsY - 28);
  drawBullet('Nacionalidad: país de origen.', instructionsY - 42);
  drawBullet('Etnia: Alacalufe, atacameño, aimara, colla, diaguita, mapuche, quechua, rapa nui, yagán, ninguna.', instructionsY - 56);
  
  // SECTION: CONSENTIMIENTO INFORMADO
  const consTitle = 'CONSENTIMIENTO INFORMADO';
  const consTitleWidth = helveticaBold.widthOfTextAtSize(consTitle, 11);
  page.drawText(consTitle, {
    x: (width - consTitleWidth) / 2,
    y: 295,
    size: 11,
    font: helveticaBold,
    color: black,
  });
  
  // Consent Legal Paragraph text
  const legalParagraphs = [
    'De acuerdo a la ley 19.779 y el Decreto N°182/2005, el examen de detección del VIH debe ser voluntario, con entrega de información pre test y consejería post test, con consentimiento escrito y existe una corresponsabilidad en su búsqueda de resultados del examen VIH.',
    'VOLUNTARIO: Usted decide si quiere hacerse el examen o no. Su decisión es libre y voluntaria, no alterará su derecho a la atención que le corresponde.',
    'CON ENTREGA DE INFORMACIÓN PRE TEST: Usted debe recibir información, orientación y apoyo antes de realizarse el examen, firmando frente a la frase que representa su decisión.',
    'CORRESPONSABILIDAD: El equipo de salud se compromete a entregarle el resultado del examen y usted como paciente a la búsqueda de éste.'
  ];
  
  let currentY = 280;
  
  // High-fidelity fully-justified text wrapping function
  const drawWrappedText = (
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    fontSize: number,
    lineSpacing: number,
    boldPrefix: string = ''
  ) => {
    let words = text.split(' ');
    let lines: string[][] = [];
    let currentLineWords: string[] = [];
    let currentLineWidth = 0;
    
    let wordsToProcess = [...words];
    let startX = x;
    let prefixWidth = 0;
    
    if (boldPrefix && text.startsWith(boldPrefix)) {
      prefixWidth = helveticaBold.widthOfTextAtSize(boldPrefix + ' ', fontSize);
      wordsToProcess = text.slice(boldPrefix.length).trim().split(' ');
    }
    
    // Group words into lines
    for (let i = 0; i < wordsToProcess.length; i++) {
      const word = wordsToProcess[i];
      const wordWidth = helvetica.widthOfTextAtSize(word + ' ', fontSize);
      
      const currentPrefixSpace = (lines.length === 0) ? prefixWidth : 0;
      if (currentLineWidth + wordWidth + currentPrefixSpace > maxWidth && currentLineWords.length > 0) {
        lines.push(currentLineWords);
        currentLineWords = [word];
        currentLineWidth = wordWidth;
      } else {
        currentLineWords.push(word);
        currentLineWidth += wordWidth;
      }
    }
    if (currentLineWords.length > 0) {
      lines.push(currentLineWords);
    }
    
    // Draw each line
    for (let i = 0; i < lines.length; i++) {
      const lineWords = lines[i];
      const isLastLine = (i === lines.length - 1);
      let drawX = x;
      
      if (i === 0 && boldPrefix) {
        page.drawText(boldPrefix, {
          x: x,
          y: y,
          size: fontSize,
          font: helveticaBold,
          color: black,
        });
        drawX += prefixWidth;
      }
      
      if (isLastLine || lineWords.length <= 1) {
        // Left align last line or single word lines
        const textToDraw = lineWords.join(' ');
        page.drawText(textToDraw, {
          x: drawX,
          y: y,
          size: fontSize,
          font: helvetica,
          color: black,
        });
      } else {
        // Justify text by expanding spaces between words
        const lineTextNoSpaces = lineWords.join('');
        const textWidthNoSpaces = helvetica.widthOfTextAtSize(lineTextNoSpaces, fontSize);
        const availableWidth = maxWidth - (i === 0 ? prefixWidth : 0);
        
        const totalExtraSpace = availableWidth - textWidthNoSpaces;
        const numSpaces = lineWords.length - 1;
        const spaceIncrement = totalExtraSpace / numSpaces;
        
        let wordX = drawX;
        for (let j = 0; j < lineWords.length; j++) {
          const w = lineWords[j];
          page.drawText(w, {
            x: wordX,
            y: y,
            size: fontSize,
            font: helvetica,
            color: black,
          });
          wordX += helvetica.widthOfTextAtSize(w, fontSize) + spaceIncrement;
        }
      }
      
      y -= lineSpacing;
    }
    
    return y;
  };
  
  currentY = drawWrappedText(legalParagraphs[0], 50, currentY, 495, 8.5, 11);
  currentY -= 4;
  currentY = drawWrappedText(legalParagraphs[1], 50, currentY, 495, 8.5, 11, 'VOLUNTARIO:');
  currentY -= 4;
  currentY = drawWrappedText(legalParagraphs[2], 50, currentY, 495, 8.5, 11, 'CON ENTREGA DE INFORMACIÓN PRE TEST:');
  currentY -= 4;
  currentY = drawWrappedText(legalParagraphs[3], 50, currentY, 495, 8.5, 11, 'CORRESPONSABILIDAD:');
  
  // Consent checkboxes/signature lines
  const consentAcceptText = 'Acepto realizarme el examen de detección del VIH:';
  const consentRejectText = 'Rechazo realizarme el examen de detección del VIH:';
  const formattedPatientName = fullNombre.toUpperCase();
  
  // Position consent items close to the text above
  currentY -= 15;
  
  // Accept Option
  page.drawText(consentAcceptText, {
    x: 50,
    y: currentY,
    size: 9.5,
    font: helveticaBold,
    color: black,
  });
  page.drawLine({
    start: { x: 285, y: currentY - 2 },
    end: { x: 545, y: currentY - 2 },
    thickness: 0.8,
    color: black,
  });
  if (datos.consentimiento === 'ACEPTO' && !isNombreOmitted) {
    page.drawText(formattedPatientName, {
      x: 295,
      y: currentY + 1,
      size: 9,
      font: helvetica,
      color: valueColor,
    });
  }
  
  currentY -= 20;
  
  // Reject Option
  page.drawText(consentRejectText, {
    x: 50,
    y: currentY,
    size: 9.5,
    font: helveticaBold,
    color: black,
  });
  page.drawLine({
    start: { x: 295, y: currentY - 2 },
    end: { x: 545, y: currentY - 2 },
    thickness: 0.8,
    color: black,
  });
  if (datos.consentimiento === 'RECHAZO' && !isNombreOmitted) {
    page.drawText(formattedPatientName, {
      x: 305,
      y: currentY + 1,
      size: 9,
      font: helvetica,
      color: valueColor,
    });
  }
  
  // Place Signatures block relative to options above
  currentY -= 50;
  
  // Left: Professional
  page.drawLine({
    start: { x: 50, y: currentY },
    end: { x: 280, y: currentY },
    thickness: 0.8,
    color: black,
  });
  
  const professionalSublabel = 'Nombre y firma del profesional solicitante';
  const sublabelWidth = helvetica.widthOfTextAtSize(professionalSublabel, 8.5);
  page.drawText(professionalSublabel, {
    x: 50 + (230 - sublabelWidth) / 2,
    y: currentY - 12,
    size: 8.5,
    font: helvetica,
    color: grayDark,
  });
  
  if (datos.profesionalNombre && !omitted.profesionalNombre) {
    const pNameUpper = [datos.profesionalCargo, datos.profesionalNombre]
      .filter(Boolean)
      .join(' ')
      .toUpperCase();
    page.drawText(pNameUpper, {
      x: 60,
      y: currentY + 4,
      size: 8.5,
      font: helveticaBold,
      color: valueColor,
    });
  }
  
  // Right: Consent date
  page.drawLine({
    start: { x: 345, y: currentY },
    end: { x: 545, y: currentY },
    thickness: 0.8,
    color: black,
  });
  const dateSublabel = 'Fecha';
  const dateSubWidth = helvetica.widthOfTextAtSize(dateSublabel, 8.5);
  page.drawText(dateSublabel, {
    x: 345 + (200 - dateSubWidth) / 2,
    y: currentY - 12,
    size: 8.5,
    font: helvetica,
    color: grayDark,
  });
  
  if (datos.fechaConsentimiento) {
    const fConsentFormatted = formatFecha(datos.fechaConsentimiento);
    const dateWidth = helvetica.widthOfTextAtSize(fConsentFormatted, 9);
    page.drawText(fConsentFormatted, {
      x: 345 + (200 - dateWidth) / 2,
      y: currentY + 4,
      size: 9,
      font: helvetica,
      color: valueColor,
    });
  }
  
  // Save and return
  return await pdfDoc.save();
}
