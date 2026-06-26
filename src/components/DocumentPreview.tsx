/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FormDatos, OmittedFields } from '../types';

interface DocumentPreviewProps {
  datos: FormDatos;
  omitted: OmittedFields;
}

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
 * Extract RUT body and check digit for display
 */
function getRutClaveDigits(rutStr: string): { bodyDigits: string[]; dv: string } {
  const clean = rutStr.replace(/[\.\s-]/g, '').toUpperCase();
  if (!clean) {
    return { bodyDigits: ['', '', '', ''], dv: '' };
  }
  const dv = clean.slice(-1);
  const body = clean.slice(0, -1);
  const last4 = body.slice(-4).padStart(4, ' ');
  return { bodyDigits: last4.split(''), dv };
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ datos, omitted }) => {
  // Compute Clave values
  const iniNombre = datos.nombre && !omitted.nombre ? datos.nombre.trim().charAt(0).toUpperCase() : '';
  const iniApe1 = datos.apellido1 && !omitted.apellido1 ? datos.apellido1.trim().charAt(0).toUpperCase() : '';
  const iniApe2 = datos.apellido2 && !omitted.apellido2 && datos.apellido2.trim() ? datos.apellido2.trim().charAt(0).toUpperCase() : '#';
  
  let nacDia = ['', ''];
  let nacMes = ['', ''];
  let nacAno = ['', ''];
  if (datos.fechaNacimiento) {
    const parts = datos.fechaNacimiento.split('-');
    if (parts.length === 3) {
      nacDia = parts[2].padStart(2, '0').split('');
      nacMes = parts[1].padStart(2, '0').split('');
      nacAno = parts[0].slice(-2).padStart(2, '0').split('');
    }
  }
  
  const { bodyDigits, dv } = getRutClaveDigits(datos.rut);
  const fullNombre = [datos.nombre, datos.apellido1, datos.apellido2]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();
  const isNombreOmitted = omitted.nombre || omitted.apellido1 || omitted.apellido2;

  return (
    <div className="w-full overflow-auto bg-gray-100 p-4 flex justify-center items-start min-h-[800px]" id="preview-viewport">
      {/* Simulation of a A4 sheet of paper */}
      <div className="bg-white text-black shadow-2xl p-8 w-full max-w-[700px] min-h-[920px] aspect-[1/1.414] relative border border-gray-200 select-none flex flex-col justify-between text-xs font-sans">
        
        {/* Top Headers */}
        <div className="flex justify-between items-start mb-6">
          {/* Government Logo (Left) */}
          <div className="flex flex-col">
            <div className="flex h-3 w-12 mb-1">
              <div className="bg-[#0D3B8B] w-1/2"></div>
              <div className="bg-[#D91F26] w-1/2"></div>
            </div>
            <span className="font-bold text-[8px] leading-tight text-gray-800">Servicio de</span>
            <span className="font-bold text-[8px] leading-tight text-gray-800">Salud Tarapacá</span>
            <span className="text-[7px] text-gray-500">Ministerio de Salud</span>
          </div>

          {/* Hospital Logo (Right) */}
          <div className="flex items-start space-x-2">
            <div className="text-right">
              <span className="block font-bold text-[9px] text-gray-800">Hospital</span>
              <span className="block font-bold text-[10px] text-gray-800">Alto Hospicio</span>
            </div>
            <svg viewBox="0 0 32 36" className="w-7 h-8 pt-0.5" id="hospital-logo-svg" preserveAspectRatio="xMidYMid meet">
              {/* Top-Left Black */}
              <polygon points="6,0.68 16,0.68 11,9.34" fill="#1B1019" stroke="#1B1019" strokeWidth="0.4" strokeLinejoin="round" />
              {/* Top-Right Terracotta */}
              <polygon points="16,0.68 26,0.68 21,9.34" fill="#BF3A0E" stroke="#BF3A0E" strokeWidth="0.4" strokeLinejoin="round" />
              
              {/* Mid-Left-Upper Olive */}
              <polygon points="1,9.34 11,9.34 6,18" fill="#847E05" stroke="#847E05" strokeWidth="0.4" strokeLinejoin="round" />
              {/* Center-Upper Orange */}
              <polygon points="11,9.34 21,9.34 16,18" fill="#F49811" stroke="#F49811" strokeWidth="0.4" strokeLinejoin="round" />
              {/* Mid-Right-Upper Black */}
              <polygon points="21,9.34 31,9.34 26,18" fill="#1B1019" stroke="#1B1019" strokeWidth="0.4" strokeLinejoin="round" />
              
              {/* Mid-Left-Lower Pink */}
              <polygon points="1,26.66 11,26.66 6,18" fill="#F70086" stroke="#F70086" strokeWidth="0.4" strokeLinejoin="round" />
              {/* Center-Lower Terracotta */}
              <polygon points="11,26.66 21,26.66 16,18" fill="#BF3A0E" stroke="#BF3A0E" strokeWidth="0.4" strokeLinejoin="round" />
              {/* Mid-Right-Lower Yellow */}
              <polygon points="21,26.66 31,26.66 26,18" fill="#FAA916" stroke="#FAA916" strokeWidth="0.4" strokeLinejoin="round" />
              
              {/* Bottom-Left Black */}
              <polygon points="6,35.32 16,35.32 11,26.66" fill="#1B1019" stroke="#1B1019" strokeWidth="0.4" strokeLinejoin="round" />
              {/* Bottom-Right Pink */}
              <polygon points="16,35.32 26,35.32 21,26.66" fill="#F70086" stroke="#F70086" strokeWidth="0.4" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Form Content Wrapper */}
        <div className="flex-1 flex flex-col justify-between">
          
          {/* Title */}
          <div className="text-center mb-6">
            <h1 className="text-sm font-bold tracking-wider text-black border-b border-black pb-1 inline-block px-4">
              SOLICITUD DE EXAMEN
            </h1>
          </div>

          {/* Rows of fields */}
          <div className="space-y-3.5 mb-5 text-[11px]">
            {/* Row 1: Procedencia & Motivo */}
            <div className="flex items-baseline space-x-4">
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Procedencia:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.procedencia ? datos.procedencia.toUpperCase() : ''}
                </span>
              </div>
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Motivo del examen:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.motivoExamen ? datos.motivoExamen.toUpperCase() : ''}
                </span>
              </div>
            </div>

            {/* Row 2: Nombre & Sexo */}
            <div className="flex items-baseline space-x-4">
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Nombre y Apellidos:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-semibold tracking-wide">
                  {!isNombreOmitted ? fullNombre : ''}
                </span>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="font-bold">Sexo:</span>
                <span className="font-medium text-[10px]">M</span>
                <div className="w-3.5 h-3.5 border border-black flex items-center justify-center font-bold text-[9px] bg-white text-blue-800">
                  {datos.sexo === 'M' ? 'X' : ''}
                </div>
                <span className="font-medium text-[10px]">F</span>
                <div className="w-3.5 h-3.5 border border-black flex items-center justify-center font-bold text-[9px] bg-white text-blue-800">
                  {datos.sexo === 'F' ? 'X' : ''}
                </div>
              </div>
            </div>

            {/* Row 3: RUT & Dirección */}
            <div className="flex items-baseline space-x-4">
              <div className="flex items-baseline w-[230px] shrink-0">
                <span className="font-bold whitespace-nowrap">R.U.T:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.rut ? datos.rut.toUpperCase() : ''}
                </span>
              </div>
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Dirección:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.direccion ? datos.direccion.toUpperCase() : ''}
                </span>
              </div>
            </div>

            {/* Row 4: Código SUR-VIH & Folio SIGGES */}
            <div className="flex items-baseline space-x-4">
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Código SUR-VIH:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.codigoSurVih ? datos.codigoSurVih.toUpperCase() : ''}
                </span>
              </div>
              <div className="flex items-baseline w-[220px] shrink-0">
                <span className="font-bold whitespace-nowrap">Folio SIGGES:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.folioSigges ? datos.folioSigges.toUpperCase() : ''}
                </span>
              </div>
            </div>

            {/* Row 5: Género, Nacionalidad, Etnia */}
            <div className="flex items-baseline space-x-4">
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Género:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {datos.genero}
                </span>
              </div>
              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap">Nacionalidad:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {!omitted.nacionalidad ? datos.nacionalidad.toUpperCase() : ''}
                </span>
              </div>
              <div className="flex items-baseline w-[130px] shrink-0">
                <span className="font-bold whitespace-nowrap">Etnia:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {datos.etnia}
                </span>
              </div>
            </div>

            {/* Row 6: Teléfono, Embarazada & Edad gestacional */}
            <div className="flex items-baseline space-x-4">
              <div className="flex items-baseline w-[160px] shrink-0">
                <span className="font-bold whitespace-nowrap">Teléfono:</span>
                <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                  {datos.telefono && !omitted.telefono ? `+569 ${datos.telefono}` : ''}
                </span>
              </div>
              
              <div className="flex items-center space-x-1.5 shrink-0">
                <span className="font-bold">Embarazada:</span>
                <span className="font-medium">SI</span>
                <div className="w-3.5 h-3.5 border border-black flex items-center justify-center font-bold text-[9px] bg-white text-blue-800">
                  {datos.embarazada === 'SI' ? 'X' : ''}
                </div>
                <span className="font-medium">NO</span>
                <div className="w-3.5 h-3.5 border border-black flex items-center justify-center font-bold text-[9px] bg-white text-blue-800">
                  {datos.embarazada === 'NO' ? 'X' : ''}
                </div>
              </div>

              <div className="flex items-baseline flex-1 min-w-0">
                <span className="font-bold whitespace-nowrap ml-1 text-gray-700">Edad gest.:</span>
                <span className="border-b border-gray-400 flex-1 mx-1 pl-2 pb-0.5 text-center min-h-[16px] text-blue-800 font-medium">
                  {omitted.edadGestacional ? '' : (datos.embarazada === 'SI' ? datos.edadGestacional : '---')}
                </span>
                <span className="font-bold text-[10px] whitespace-nowrap text-gray-700">semanas</span>
              </div>
            </div>
          </div>

          {/* CLAVE IDENTIFICATORIA SECTION */}
          <div className="border border-dashed border-gray-300 p-3 bg-gray-50/50 rounded-md mb-4">
            <h2 className="text-center font-bold text-[11px] uppercase tracking-wider mb-2.5 text-black">
              CLAVE IDENTIFICATORIA
            </h2>
            
            <div className="grid grid-cols-12 gap-2 text-center">
              {/* Iniciales Block */}
              <div className="col-span-3 flex flex-col items-center border-r border-gray-200 pr-2">
                <span className="text-[9px] font-bold text-gray-600 mb-1">Iniciales</span>
                <div className="flex space-x-1">
                  {[iniNombre, iniApe1, iniApe2].map((ch, idx) => (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">
                        {ch}
                      </div>
                      <span className="text-[6px] text-gray-500 mt-0.5 leading-none">
                        {idx === 0 ? 'Nom' : idx === 1 ? '1° Ap' : '2° Ap'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fecha de nacimiento Block */}
              <div className="col-span-5 flex flex-col items-center border-r border-gray-200 px-1">
                <span className="text-[9px] font-bold text-gray-600 mb-1">Fecha de nacimiento</span>
                <div className="flex space-x-1">
                  {/* Día */}
                  <div className="flex flex-col items-center">
                    <div className="flex space-x-0.5">
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">{nacDia[0] || ''}</div>
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">{nacDia[1] || ''}</div>
                    </div>
                    <span className="text-[6px] text-gray-500 mt-0.5 leading-none">Día</span>
                  </div>
                  {/* Divider */}
                  <div className="w-1"></div>
                  {/* Mes */}
                  <div className="flex flex-col items-center">
                    <div className="flex space-x-0.5">
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">{nacMes[0] || ''}</div>
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">{nacMes[1] || ''}</div>
                    </div>
                    <span className="text-[6px] text-gray-500 mt-0.5 leading-none">Mes</span>
                  </div>
                  {/* Divider */}
                  <div className="w-1"></div>
                  {/* Año */}
                  <div className="flex flex-col items-center">
                    <div className="flex space-x-0.5">
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">{nacAno[0] || ''}</div>
                      <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">{nacAno[1] || ''}</div>
                    </div>
                    <span className="text-[6px] text-gray-500 mt-0.5 leading-none">Año</span>
                  </div>
                </div>
              </div>

              {/* 4 últimos dígitos RUT Block */}
              <div className="col-span-4 flex flex-col items-center pl-1">
                <span className="text-[9px] font-bold text-gray-600 mb-1">4 últimos dígitos RUT</span>
                <div className="flex items-center space-x-1">
                  {bodyDigits.map((digit, idx) => (
                    <div key={idx} className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">
                      {digit}
                    </div>
                  ))}
                  <span className="font-bold text-xs">-</span>
                  <div className="w-[18px] h-[18px] border border-black flex items-center justify-center font-bold text-[10px] bg-white text-blue-900">
                    {dv}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 7: Fecha Solicitud & Profesional */}
          <div className="flex items-baseline space-x-4 mb-3 text-[11px]">
            <div className="flex items-baseline w-[180px] shrink-0">
              <span className="font-bold whitespace-nowrap">Fecha de Solicitud:</span>
              <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                {formatFecha(datos.fechaSolicitud)}
              </span>
            </div>
            <div className="flex items-baseline flex-1 min-w-0">
              <span className="font-bold whitespace-nowrap">Profesional Solicitante:</span>
              <span className="border-b border-gray-400 flex-1 ml-1 pl-2 pb-0.5 min-h-[16px] text-blue-800 font-medium">
                {!omitted.profesionalNombre && (datos.profesionalCargo || datos.profesionalNombre) ? (
                  `${datos.profesionalCargo} ${datos.profesionalNombre}`.toUpperCase()
                ) : ''}
              </span>
            </div>
          </div>

          {/* Bullet points instructions */}
          <div className="text-[10px] leading-relaxed text-slate-800 pl-4 space-y-0.5 mb-4">
            <p>• Use letra imprenta y clara, diferencia U de V.</p>
            <p>• No se aceptará muestras para VIH que no vengan sin esta solicitud o que tengan alguno de los campos vacíos.</p>
            <p>• Género: femenino, masculino, transexual.</p>
            <p>• Nacionalidad: país de origen.</p>
            <p>• Etnia: Alacalufe, atacameño, aimara, colla, diaguita, mapuche, quechua, rapa nui, yagán, ninguna.</p>
          </div>

          {/* CONSENTIMIENTO INFORMADO SECTION */}
          <div className="border border-gray-200 bg-gray-50/30 p-2.5 rounded mb-4">
            <h2 className="text-center font-bold text-[11px] uppercase tracking-wider mb-2 text-black">
              CONSENTIMIENTO INFORMADO
            </h2>
            <div className="text-[9.5px] leading-relaxed text-slate-800 space-y-1.5 text-justify">
              <p>
                De acuerdo a la ley 19.779 y el Decreto N°182/2005, el examen de detección del VIH debe ser voluntario, con entrega de información pre test y consejería post test, con consentimiento escrito y existe una corresponsabilidad en su búsqueda de resultados del examen VIH.
              </p>
              <p>
                <strong className="text-black uppercase">Voluntario:</strong> Usted decide si quiere hacerse el examen o no. Su decisión es libre y voluntaria, no alterará su derecho a la atención que le corresponde.
              </p>
              <p>
                <strong className="text-black uppercase">Con entrega de información pre test:</strong> Usted debe recibir información, orientación y apoyo antes de realizarse el examen, firmando frente a la frase que representa su decisión.
              </p>
              <p>
                <strong className="text-black uppercase">Corresponsabilidad:</strong> El equipo de salud se compromete a entregarle el resultado del examen y usted como paciente a la búsqueda de éste.
              </p>
            </div>
          </div>

          {/* Consent Options Signatures */}
          <div className="space-y-3 mb-8 text-[11px]">
            <div className="flex items-baseline">
              <span className="font-bold whitespace-nowrap text-gray-800 text-[10.5px]">Acepto realizarme el examen de detección del VIH:</span>
              <span className="border-b border-gray-400 flex-1 ml-1 pl-3 pb-0.5 text-blue-800 font-semibold tracking-wider text-[10.5px] min-h-[16px]">
                {datos.consentimiento === 'ACEPTO' && !isNombreOmitted ? fullNombre : ''}
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="font-bold whitespace-nowrap text-gray-800 text-[10.5px]">Rechazo realizarme el examen de detección del VIH:</span>
              <span className="border-b border-gray-400 flex-1 ml-1 pl-3 pb-0.5 text-blue-800 font-semibold tracking-wider text-[10.5px] min-h-[16px]">
                {datos.consentimiento === 'RECHAZO' && !isNombreOmitted ? fullNombre : ''}
              </span>
            </div>
          </div>

          {/* Bottom signatures */}
          <div className="flex justify-between items-end mt-2 pt-4 px-2 text-[11px]">
            <div className="w-[220px] text-center">
              <div className="border-b border-gray-400 pb-1 text-center font-medium text-blue-900 text-[10.5px] min-h-[16px]">
                {!omitted.profesionalNombre && datos.profesionalNombre ? `${datos.profesionalCargo} ${datos.profesionalNombre}`.toUpperCase() : ''}
              </div>
              <span className="text-[8.5px] text-gray-500 mt-1 block">Nombre y firma del profesional solicitante</span>
            </div>

            <div className="w-[180px] text-center">
              <div className="border-b border-gray-400 pb-1 text-center font-medium text-blue-900 text-[10.5px] min-h-[16px]">
                {formatFecha(datos.fechaConsentimiento)}
              </div>
              <span className="text-[8.5px] text-gray-500 mt-1 block">Fecha</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
