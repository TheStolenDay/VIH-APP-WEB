/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  RefreshCw, 
  FilePlus, 
  Trash2, 
  Eye, 
  User, 
  ShieldCheck, 
  Smartphone, 
  CheckCircle, 
  AlertTriangle, 
  HeartHandshake, 
  Layers,
  HelpCircle
} from 'lucide-react';
import { FormDatos, OmittedFields, OMITTED_FIELDS_DEFAULT, FORM_DATOS_DEFAULT, SexoType, GeneroType, EtniaType, ConsentimientoType } from './types';
import { formatChileanRut, validateChileanRut, validatePhone } from './utils/validation';
import { DocumentPreview } from './components/DocumentPreview';
import { generateVIHPdf } from './utils/pdfGenerator';

export default function App() {
  const [datos, setDatos] = useState<FormDatos>(FORM_DATOS_DEFAULT);
  const [omitted, setOmitted] = useState<OmittedFields>(OMITTED_FIELDS_DEFAULT);
  const [showPreviewMobile, setShowPreviewMobile] = useState<boolean>(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [rutWarning, setRutWarning] = useState<boolean>(false);
  const [generationSuccess, setGenerationSuccess] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Auto-fill Clave Identificatoria logic preview
  const iniNombre = datos.nombre && !omitted.nombre ? datos.nombre.trim().charAt(0).toUpperCase() : '';
  const iniApe1 = datos.apellido1 && !omitted.apellido1 ? datos.apellido1.trim().charAt(0).toUpperCase() : '';
  const iniApe2 = datos.apellido2 && !omitted.apellido2 && datos.apellido2.trim() ? datos.apellido2.trim().charAt(0).toUpperCase() : '#';

  // Listen to phone number changes for real-time validation
  useEffect(() => {
    if (datos.telefono && !omitted.telefono) {
      const { error } = validatePhone(datos.telefono);
      setPhoneError(error);
    } else {
      setPhoneError(null);
    }
  }, [datos.telefono, omitted.telefono]);

  // Listen to RUT changes for validation warning
  useEffect(() => {
    if (datos.rut && !omitted.rut) {
      const isValid = validateChileanRut(datos.rut);
      setRutWarning(!isValid);
    } else {
      setRutWarning(false);
    }
  }, [datos.rut, omitted.rut]);

  // Handle standard input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'rut') {
      const formatted = formatChileanRut(value);
      setDatos(prev => ({ ...prev, [name]: formatted }));
    } else if (name === 'telefono') {
      // Allow only digits
      const digits = value.replace(/\D/g, '').slice(0, 8);
      setDatos(prev => ({ ...prev, [name]: digits }));
    } else if (name === 'nombre' || name === 'apellido1' || name === 'apellido2') {
      // Force upper case
      setDatos(prev => ({ ...prev, [name]: value.toUpperCase() }));
    } else {
      setDatos(prev => ({ ...prev, [name]: value }));
    }
  };

  // Toggle Omit status for a field
  const toggleOmit = (field: keyof OmittedFields) => {
    setOmitted(prev => {
      const updated = { ...prev, [field]: !prev[field] };
      
      // If setting to omitted, clear the corresponding field in state
      if (updated[field]) {
        setDatos(d => {
          const next = { ...d };
          if (field === 'nombre') next.nombre = '';
          else if (field === 'apellido1') next.apellido1 = '';
          else if (field === 'apellido2') next.apellido2 = '';
          else if (field === 'procedencia') next.procedencia = '';
          else if (field === 'motivoExamen') next.motivoExamen = '';
          else if (field === 'rut') next.rut = '';
          else if (field === 'direccion') next.direccion = '';
          else if (field === 'codigoSurVih') next.codigoSurVih = '';
          else if (field === 'folioSigges') next.folioSigges = '';
          else if (field === 'nacionalidad') next.nacionalidad = '';
          else if (field === 'telefono') next.telefono = '';
          else if (field === 'edadGestacional') next.edadGestacional = '';
          else if (field === 'profesionalNombre') next.profesionalNombre = '';
          return next;
        });
      }
      return updated;
    });
  };

  // Populate sample data
  const cargarDatosEjemplo = () => {
    setDatos({
      procedencia: 'HOSPITAL ALTO HOSPICIO - URGENCIAS',
      motivoExamen: 'CONTROL PREVENTIVO VOLUNTARIO',
      nombre: 'JUAN CARLOS',
      apellido1: 'PEREZ',
      apellido2: 'GOMEZ',
      sexo: 'M',
      rut: '19.827.163-K',
      direccion: 'PASAJE LOS COPIHUES 2149, ALTO HOSPICIO',
      codigoSurVih: 'SV-2026-904',
      folioSigges: '4810294',
      genero: 'MASCULINO',
      nacionalidad: 'CHILENA',
      etnia: 'AIMARA',
      telefono: '87654321',
      embarazada: 'NO',
      edadGestacional: '',
      fechaNacimiento: '1995-10-24',
      fechaSolicitud: '2026-06-24',
      profesionalCargo: 'MATRÓN',
      profesionalNombre: 'MARCOS ANDRES SALINAS DIAZ',
      consentimiento: 'ACEPTO',
      fechaConsentimiento: '2026-06-24',
    });
    setOmitted(OMITTED_FIELDS_DEFAULT);
    setGenerationSuccess(false);
  };

  // Clear all fields
  const limpiarFormulario = () => {
    setDatos(FORM_DATOS_DEFAULT);
    setOmitted(OMITTED_FIELDS_DEFAULT);
    setPhoneError(null);
    setRutWarning(false);
    setGenerationSuccess(false);
  };

  // Trigger PDF Generation and download
  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    try {
      const pdfBytes = await generateVIHPdf(datos, omitted);
      
      // Create a blob and trigger download
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const patientLastName = datos.apellido1 ? datos.apellido1.replace(/\s+/g, '_') : 'DOCUMENTO';
      const patientFirstName = datos.nombre ? datos.nombre.split(' ')[0] : 'VIH';
      link.download = `Solicitud_Examen_VIH_${patientLastName}_${patientFirstName}.pdf`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setGenerationSuccess(true);
      setTimeout(() => setGenerationSuccess(false), 5000);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGenerating(false);
    }
  };
  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden border border-slate-300" id="app-root">
      {/* Header: Institutional Branding */}
      <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm" id="institutional-header">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-blue-900 flex items-center justify-center text-white font-bold rounded-sm text-sm shrink-0 shadow-sm" id="brand-logo-mns">
            MNS
          </div>
          <div>
            <h1 className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Ministerio de Salud</h1>
            <h2 className="text-sm font-extrabold text-blue-900 uppercase tracking-tight">Hospital Alto Hospicio | Servicio de Salud Tarapacá</h2>
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <div className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 rounded uppercase tracking-wider shadow-sm">Sistema Activo</div>
          <div className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200 rounded uppercase tracking-wider shadow-sm">V. 2.4.0</div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden" id="app-workspace">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-slate-900 text-slate-300 p-6 flex flex-col gap-6 border-r border-slate-800 shrink-0 select-none" id="sidebar-nav">
          <div className="space-y-4">
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Operación</p>
            
            <button 
              className="w-full flex items-center gap-3 px-3 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-750 transition-colors shadow-sm text-left cursor-pointer"
              id="sidebar-btn-solicitud"
            >
              <FileText className="w-4 h-4 text-blue-200 shrink-0" />
              <span>Solicitud de Examen</span>
            </button>
            
            <button 
              onClick={cargarDatosEjemplo}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md text-sm transition-colors text-left cursor-pointer text-slate-300 hover:text-white"
              id="sidebar-btn-ejemplo"
              title="Cargar un conjunto de datos clínicos de ejemplo"
            >
              <FilePlus className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Cargar Ejemplo</span>
            </button>
            
            <button 
              onClick={limpiarFormulario}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md text-sm transition-colors text-left cursor-pointer text-slate-300 hover:text-white"
              id="sidebar-btn-limpiar"
              title="Reiniciar todo el formulario clínico"
            >
              <Trash2 className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Limpiar Formulario</span>
            </button>
          </div>

          <div className="mt-auto" id="sidebar-footer-card">
            <div className="p-4 bg-slate-800 rounded-lg border border-slate-750 shadow-inner">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Profesional Activo</p>
              <p className="text-xs font-bold text-white mb-1 uppercase truncate" id="active-prof-name">
                {datos.profesionalNombre ? datos.profesionalNombre : "Dr. Rodrigo Valenzuela"}
              </p>
              <p className="text-[10px] text-slate-400" id="active-prof-role">
                {datos.profesionalCargo ? `${datos.profesionalCargo} Staff` : "Médico Staff - Matrícula 9928-1"}
              </p>
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <section className="flex-1 flex overflow-hidden" id="main-content-layout">
          
          {/* Form Side */}
          <div className="w-1/2 p-6 flex flex-col gap-5 overflow-y-auto bg-white shadow-inner border-r border-slate-200" id="clinical-form-container">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2" id="clinical-form-title">
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full"></span> Formulario Clínico VIH
            </h3>

            {/* General Guidance Alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3.5 text-xs text-blue-900 flex gap-2.5 shadow-xs" id="guidance-alert">
              <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Todos los datos ingresados se formatean a <strong className="text-blue-950">MAYÚSCULAS</strong>. Use el botón <span className="bg-slate-200/80 text-slate-700 px-1 py-0.5 rounded font-mono text-[9px] font-bold">omitir</span> para forzar el vacío de un campo si no dispone de esa información clínica.
              </p>
            </div>

            {/* Patient Section */}
            <div className="grid grid-cols-2 gap-4" id="form-grid-fields">
              
              {/* Procedencia */}
              <div className="col-span-2 flex flex-col gap-1" id="field-group-procedencia">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    Procedencia del Paciente <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('procedencia')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.procedencia ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-procedencia"
                  >
                    {omitted.procedencia ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.procedencia ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Procedencia Omitida</div>
                ) : (
                  <input 
                    type="text" 
                    name="procedencia"
                    value={datos.procedencia}
                    onChange={handleInputChange}
                    placeholder="Ej. HOSPITAL ALTO HOSPICIO - URGENCIAS"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                    id="input-procedencia"
                    required
                  />
                )}
              </div>

              {/* Motivo Examen */}
              <div className="col-span-2 flex flex-col gap-1" id="field-group-motivo">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    Motivo del Examen <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('motivoExamen')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.motivoExamen ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-motivo"
                  >
                    {omitted.motivoExamen ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.motivoExamen ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Motivo Omitido</div>
                ) : (
                  <input 
                    type="text" 
                    name="motivoExamen"
                    value={datos.motivoExamen}
                    onChange={handleInputChange}
                    placeholder="Ej. BÚSQUEDA ACTIVA, CONTROL PREVENTIVO"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                    id="input-motivo"
                    required
                  />
                )}
              </div>

              {/* Nombre completo splits */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-nombre">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nombres <span className="text-red-500">*</span></label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('nombre')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.nombre ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-nombre"
                  >
                    {omitted.nombre ? 'Ver' : 'Omitir'}
                  </button>
                </div>
                {omitted.nombre ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Nombres Omitidos</div>
                ) : (
                  <input 
                    type="text" 
                    name="nombre"
                    value={datos.nombre}
                    onChange={handleInputChange}
                    placeholder="CARLOS"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-nombre"
                    required
                  />
                )}
              </div>

              {/* Apellidos split 1 */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-apellido1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Primer Apellido <span className="text-red-500">*</span></label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('apellido1')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.apellido1 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-apellido1"
                  >
                    {omitted.apellido1 ? 'Ver' : 'Omitir'}
                  </button>
                </div>
                {omitted.apellido1 ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Primer Apellido Omitido</div>
                ) : (
                  <input 
                    type="text" 
                    name="apellido1"
                    value={datos.apellido1}
                    onChange={handleInputChange}
                    placeholder="SOTO"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-apellido1"
                    required
                  />
                )}
              </div>

              {/* Apellidos split 2 */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-apellido2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Segundo Apellido</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('apellido2')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.apellido2 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-apellido2"
                  >
                    {omitted.apellido2 ? 'Ver' : 'Omitir'}
                  </button>
                </div>
                {omitted.apellido2 ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Segundo Apellido Omitido</div>
                ) : (
                  <input 
                    type="text" 
                    name="apellido2"
                    value={datos.apellido2}
                    onChange={handleInputChange}
                    placeholder="PEREZ"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-apellido2"
                  />
                )}
              </div>

              {/* R.U.T */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-rut">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">R.U.T.</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('rut')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.rut ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-rut"
                  >
                    {omitted.rut ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.rut ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">RUT Omitido</div>
                ) : (
                  <div className="relative">
                    <input 
                      type="text" 
                      name="rut"
                      value={datos.rut}
                      onChange={handleInputChange}
                      placeholder="12.345.678-K"
                      className={`w-full p-2 border rounded text-sm font-mono uppercase focus:outline-none focus:ring-1 ${rutWarning ? 'border-amber-400 focus:ring-amber-500 focus:border-amber-500 bg-amber-50/10' : 'border-slate-300 focus:ring-blue-600 focus:border-blue-600'}`}
                      id="input-rut"
                    />
                    {datos.rut && !rutWarning && (
                      <CheckCircle className="w-4 h-4 text-emerald-500 absolute right-2.5 top-3" />
                    )}
                    {datos.rut && rutWarning && (
                      <div className="flex items-center gap-1 text-[9px] text-amber-600 font-semibold mt-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Dígito verificador inválido o RUT incompleto</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sexo */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-sexo">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sexo</label>
                <div className="flex gap-6 p-2 border border-slate-200 rounded bg-slate-50/50" id="sexo-radio-group">
                  <label className="text-xs flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
                    <input 
                      type="radio" 
                      name="sexo" 
                      value="M" 
                      checked={datos.sexo === 'M'}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-600 border-slate-300"
                    /> 
                    <span>M (Masculino)</span>
                  </label>
                  <label className="text-xs flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
                    <input 
                      type="radio" 
                      name="sexo" 
                      value="F" 
                      checked={datos.sexo === 'F'}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-600 border-slate-300"
                    /> 
                    <span>F (Femenino)</span>
                  </label>
                </div>
              </div>

              {/* Nacionalidad */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-nacionalidad">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nacionalidad</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('nacionalidad')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.nacionalidad ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-nacionalidad"
                  >
                    {omitted.nacionalidad ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.nacionalidad ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Nacionalidad Omitida</div>
                ) : (
                  <input 
                    type="text" 
                    name="nacionalidad"
                    value={datos.nacionalidad}
                    onChange={handleInputChange}
                    placeholder="CHILENA"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-nacionalidad"
                  />
                )}
              </div>

              {/* Etnia */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-etnia">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Etnia</label>
                <select
                  name="etnia"
                  value={datos.etnia}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-slate-300 rounded text-sm bg-white uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                  id="select-etnia"
                >
                  <option value="">Seleccione...</option>
                  <option value="ALACALUFE">Alacalufe</option>
                  <option value="ATACAMEÑO">Atacameño</option>
                  <option value="AIMARA">Aimara</option>
                  <option value="COLLA">Colla</option>
                  <option value="DIAGUITA">Diaguita</option>
                  <option value="MAPUCHE">Mapuche</option>
                  <option value="QUECHUA">Quechua</option>
                  <option value="RAPA NUI">Rapa Nui</option>
                  <option value="YAGÁN">Yagán</option>
                  <option value="NINGUNA">Ninguna / No pertenece</option>
                </select>
              </div>

              {/* Género */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-genero">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Género</label>
                <select
                  name="genero"
                  value={datos.genero}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-slate-300 rounded text-sm bg-white uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                  id="select-genero"
                >
                  <option value="">Seleccione...</option>
                  <option value="FEMENINO">Femenino</option>
                  <option value="MASCULINO">Masculino</option>
                  <option value="TRANSEXUAL">Transexual</option>
                </select>
              </div>

              {/* Teléfono */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-telefono">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Teléfono</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('telefono')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.telefono ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-telefono"
                  >
                    {omitted.telefono ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.telefono ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Teléfono Omitido</div>
                ) : (
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-500 font-bold bg-slate-100 px-2 py-2 border border-slate-300 rounded select-none shrink-0">+569</span>
                      <input 
                        type="text" 
                        name="telefono"
                        maxLength={8}
                        value={datos.telefono}
                        onChange={handleInputChange}
                        placeholder="94837261"
                        className={`w-full p-2 border rounded text-sm focus:outline-none focus:ring-1 ${phoneError ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-slate-300 focus:ring-blue-600 focus:border-blue-600'}`}
                        id="input-telefono"
                      />
                    </div>
                    {phoneError && (
                      <span className="text-[9px] text-red-600 font-bold flex items-center gap-1 mt-1">
                        <AlertTriangle className="w-3 h-3" />
                        {phoneError}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Dirección */}
              <div className="col-span-2 flex flex-col gap-1" id="field-group-direccion">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Dirección Particular</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('direccion')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.direccion ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-direccion"
                  >
                    {omitted.direccion ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.direccion ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Dirección Omitida</div>
                ) : (
                  <input 
                    type="text" 
                    name="direccion"
                    value={datos.direccion}
                    onChange={handleInputChange}
                    placeholder="Ej. AV. LAS PARCELAS 1234, ALTO HOSPICIO"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-direccion"
                  />
                )}
              </div>

              {/* Código SUR-VIH */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-survih">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Código SUR-VIH</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('codigoSurVih')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.codigoSurVih ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-survih"
                  >
                    {omitted.codigoSurVih ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.codigoSurVih ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Omitido</div>
                ) : (
                  <input 
                    type="text" 
                    name="codigoSurVih"
                    value={datos.codigoSurVih}
                    onChange={handleInputChange}
                    placeholder="Ej. SV-2026-904"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-survih"
                  />
                )}
              </div>

              {/* Folio SIGGES */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-sigges">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Folio SIGGES</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('folioSigges')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.folioSigges ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-sigges"
                  >
                    {omitted.folioSigges ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.folioSigges ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Omitido</div>
                ) : (
                  <input 
                    type="text" 
                    name="folioSigges"
                    value={datos.folioSigges}
                    onChange={handleInputChange}
                    placeholder="Ej. 4810294"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                    id="input-sigges"
                  />
                )}
              </div>

              {/* Embarazada Option */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-embarazada">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">¿Embarazada?</label>
                <div className="flex gap-6 p-2 border border-slate-200 rounded bg-slate-50/50" id="embarazada-radio-group">
                  <label className="text-xs flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
                    <input 
                      type="radio" 
                      name="embarazada" 
                      value="SI" 
                      checked={datos.embarazada === 'SI'}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 border-slate-300"
                    /> 
                    <span>SÍ</span>
                  </label>
                  <label className="text-xs flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
                    <input 
                      type="radio" 
                      name="embarazada" 
                      value="NO" 
                      checked={datos.embarazada === 'NO'}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 border-slate-300"
                    /> 
                    <span>NO</span>
                  </label>
                </div>
              </div>

              {/* Edad gestacional (Conditional on SI) */}
              {datos.embarazada === 'SI' && (
                <div className="col-span-1 flex flex-col gap-1 bg-blue-50/40 p-2 border border-blue-100 rounded" id="field-group-edad-gestacional">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-blue-900 uppercase tracking-wider">Semanas Gestación</label>
                    <button
                      type="button"
                      onClick={() => toggleOmit('edadGestacional')}
                      className={`text-[8px] font-bold px-1 py-0.5 rounded transition-all cursor-pointer ${omitted.edadGestacional ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-800'}`}
                      id="omit-btn-gestacion"
                    >
                      {omitted.edadGestacional ? 'Restaurar' : 'Omitir'}
                    </button>
                  </div>
                  {omitted.edadGestacional ? (
                    <div className="p-1.5 bg-red-50 text-red-700 rounded text-[11px] border border-red-100 italic">Omitida</div>
                  ) : (
                    <input 
                      type="number" 
                      name="edadGestacional"
                      min={1}
                      max={45}
                      value={datos.edadGestacional}
                      onChange={handleInputChange}
                      placeholder="Ej. 12"
                      className="w-full p-1.5 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-blue-600 bg-white"
                      id="input-edadgestacional"
                    />
                  )}
                </div>
              )}

              {/* Fecha Nacimiento */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-nacimiento">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fecha Nacimiento</label>
                <input 
                  type="date" 
                  name="fechaNacimiento"
                  value={datos.fechaNacimiento}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                  id="input-nacimiento"
                />
              </div>

              {/* Fecha Solicitud */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-solicitud">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fecha Solicitud</label>
                <input 
                  type="date" 
                  name="fechaSolicitud"
                  value={datos.fechaSolicitud}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                  id="input-solicitud"
                />
              </div>

              {/* Profesional Cargo/Título */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-profcargo">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cargo del Profesional</label>
                <select
                  name="profesionalCargo"
                  value={datos.profesionalCargo}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-slate-300 rounded text-sm bg-white uppercase focus:ring-1 focus:ring-blue-600"
                  id="select-profcargo"
                >
                  <option value="">Seleccione...</option>
                  <option value="ENFERMERA">Enfermera</option>
                  <option value="ENFERMERO">Enfermero</option>
                  <option value="KINE">Kine</option>
                  <option value="MATRONA">Matrona</option>
                  <option value="MATRÓN">Matrón</option>
                  <option value="MÉDICA">Médica</option>
                  <option value="MÉDICO">Médico</option>
                  <option value="QUÍMICA">Química</option>
                  <option value="QUÍMICO">Químico</option>
                  <option value="TENS">TENS</option>
                  <option value="TM">TM</option>
                </select>
              </div>

              {/* Nombre Profesional Solicitante */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-profnombre">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nombre Profesional</label>
                  <button
                    type="button"
                    onClick={() => toggleOmit('profesionalNombre')}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${omitted.profesionalNombre ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    id="omit-btn-profnombre"
                  >
                    {omitted.profesionalNombre ? 'Restaurar' : 'Omitir'}
                  </button>
                </div>
                {omitted.profesionalNombre ? (
                  <div className="p-2 bg-red-50 text-red-700 rounded text-xs border border-red-100 italic font-medium">Nombre Profesional Omitido</div>
                ) : (
                  <input 
                    type="text" 
                    name="profesionalNombre"
                    value={datos.profesionalNombre}
                    onChange={handleInputChange}
                    placeholder="Dr. Rodrigo Valenzuela"
                    className="w-full p-2 border border-slate-300 rounded text-sm uppercase focus:ring-1 focus:ring-blue-600"
                    id="input-profnombre"
                  />
                )}
              </div>

              {/* Fecha Consentimiento */}
              <div className="col-span-1 flex flex-col gap-1" id="field-group-fechaconsent">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fecha Firma Consentimiento</label>
                <input 
                  type="date" 
                  name="fechaConsentimiento"
                  value={datos.fechaConsentimiento}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-blue-600"
                  id="input-fechaconsentimiento"
                />
              </div>

            </div>

            {/* Identificatory Key Result Section (Clave Identificatoria) */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg shadow-sm mt-1" id="identificatory-key-block">
              <p className="text-[10px] font-extrabold text-blue-800 uppercase mb-3 tracking-wider">Clave Identificatoria Sistema (Autocalculada)</p>
              <div className="flex items-center gap-6">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wide">Iniciales</span>
                  <div className="flex gap-1">
                    <div className="w-8 h-8 bg-white border border-blue-300 flex items-center justify-center font-bold text-blue-900 rounded shadow-xs">{iniNombre || '•'}</div>
                    <div className="w-8 h-8 bg-white border border-blue-300 flex items-center justify-center font-bold text-blue-900 rounded shadow-xs">{iniApe1 || '•'}</div>
                    <div className="w-8 h-8 bg-white border border-blue-300 flex items-center justify-center font-bold text-blue-900 rounded shadow-xs">{iniApe2 || '•'}</div>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wide">F. Nacimiento</span>
                  <div className="flex gap-1">
                    {(() => {
                      const parts = datos.fechaNacimiento ? datos.fechaNacimiento.split('-') : [];
                      const dia = parts[2] ? parts[2].padStart(2, '0') : '••';
                      const mes = parts[1] ? parts[1].padStart(2, '0') : '••';
                      const ano = parts[0] ? parts[0].slice(-2).padStart(2, '0') : '••';
                      const dateChars = `${dia}${mes}${ano}`.split('');
                      return dateChars.map((ch, i) => (
                        <div key={i} className="w-8 h-8 bg-white border border-blue-300 flex items-center justify-center font-mono font-bold text-blue-900 rounded shadow-xs">{ch}</div>
                      ));
                    })()}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wide">Últ. 4 RUT</span>
                  <div className="flex gap-1">
                    {(() => {
                      const clean = datos.rut ? datos.rut.replace(/[\.\s-]/g, '') : '';
                      const dv = clean ? clean.slice(-1) : '•';
                      const body = clean ? clean.slice(0, -1) : '';
                      const last4 = body ? body.slice(-4).padStart(4, '•') : '••••';
                      const totalStr = `${last4}${dv}`.split('');
                      return totalStr.map((ch, i) => (
                        <div key={i} className="w-8 h-8 bg-white border border-blue-300 flex items-center justify-center font-mono font-bold text-blue-900 rounded shadow-xs">{ch}</div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Consent Options */}
            <div className="space-y-3 mt-1" id="field-group-consentimiento-options">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Consentimiento Informado</label>
              <div className="space-y-2">
                <div 
                  onClick={() => handleInputChange({ target: { name: 'consentimiento', value: 'ACEPTO' } } as any)}
                  className={`flex items-center gap-3 p-3 border rounded hover:bg-slate-50 transition-colors cursor-pointer select-none ${datos.consentimiento === 'ACEPTO' ? 'border-blue-400 bg-blue-50/20' : 'border-slate-200'}`}
                  id="consent-option-accept"
                >
                  <input 
                    type="radio" 
                    name="consentimiento" 
                    value="ACEPTO"
                    checked={datos.consentimiento === 'ACEPTO'}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-xs font-semibold text-slate-700">ACEPTO REALIZARME EL EXAMEN DE DETECCIÓN DE VIH</span>
                </div>
                <div 
                  onClick={() => handleInputChange({ target: { name: 'consentimiento', value: 'RECHAZO' } } as any)}
                  className={`flex items-center gap-3 p-3 border rounded hover:bg-slate-50 transition-colors cursor-pointer select-none ${datos.consentimiento === 'RECHAZO' ? 'border-red-400 bg-red-50/10' : 'border-slate-200'}`}
                  id="consent-option-reject"
                >
                  <input 
                    type="radio" 
                    name="consentimiento" 
                    value="RECHAZO"
                    checked={datos.consentimiento === 'RECHAZO'}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-red-600"
                  />
                  <span className="text-xs font-semibold text-red-800">RECHAZO REALIZARME EL EXAMEN DE DETECCIÓN DE VIH</span>
                </div>
              </div>
            </div>

          </div>

          {/* Preview Side */}
          <div className="w-1/2 bg-slate-200 p-8 flex flex-col gap-6 overflow-hidden select-none" id="pdf-preview-pane">
            <div className="flex items-center justify-between shrink-0">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vista Previa del Documento</p>
              <span className="text-[10px] bg-slate-300 px-2.5 py-1 rounded text-slate-600 uppercase font-extrabold tracking-wider">PDF Render</span>
            </div>

            {/* The "Paper" Container */}
            <div className="flex-1 overflow-y-auto max-h-[580px] rounded-lg border border-slate-300 shadow-md" id="paper-frame">
              <DocumentPreview datos={datos} omitted={omitted} />
            </div>

            {/* Bottom Actions Row */}
            <div className="flex gap-3 shrink-0" id="bottom-preview-actions-row">
              <button 
                onClick={handleDownloadPdf}
                disabled={isGenerating}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
                id="btn-trigger-pdf-download"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Generando PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4.5 h-4.5" />
                    <span>Descargar PDF</span>
                  </>
                )}
              </button>

              <button 
                onClick={limpiarFormulario}
                title="Limpiar Formulario Completo"
                className="w-14 bg-white border border-slate-300 hover:bg-slate-50 flex items-center justify-center rounded-lg shadow-sm hover:shadow transition-all cursor-pointer text-slate-600 hover:text-slate-800"
                id="btn-trigger-form-reset"
              >
                <Trash2 className="w-5 h-5" />
              </button>

              <button 
                onClick={cargarDatosEjemplo}
                className="px-6 bg-slate-800 hover:bg-slate-900 text-white py-3.5 rounded-lg font-bold text-sm shadow-sm hover:shadow transition-all uppercase tracking-wider cursor-pointer"
                id="btn-trigger-fill-seed"
              >
                Ejemplo
              </button>
            </div>

            {/* Generation Success Banner */}
            {generationSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-2 animate-fadeIn shadow-xs" id="success-notification-banner">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="block text-emerald-950 font-bold">¡Archivo Generado con Éxito!</span>
                  <span className="block text-[10px] text-emerald-700 font-normal">Se ha guardado la solicitud de examen de VIH en su carpeta de descargas.</span>
                </div>
              </div>
            )}
          </div>

        </section>
      </main>

      {/* Corporate/Ministry Footer */}
      <footer className="bg-slate-950 text-slate-400 py-4 px-6 border-t border-slate-800 text-center text-[11px] shrink-0 font-mono">
        <p>© 2026 Servicio de Salud Tarapacá. Todos los derechos reservados.</p>
        <p className="mt-0.5 text-slate-600">Desarrollado en concordancia con la Ley 19.779 y el Decreto Supremo N°182/2005 del Ministerio de Salud, Chile.</p>
      </footer>
    </div>
  );
}
