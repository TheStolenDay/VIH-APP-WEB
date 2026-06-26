/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SexoType = 'M' | 'F' | '';
export type GeneroType = 'FEMENINO' | 'MASCULINO' | 'TRANSEXUAL' | '';
export type EtniaType = 
  | 'ALACALUFE' 
  | 'ATACAMEÑO' 
  | 'AIMARA' 
  | 'COLLA' 
  | 'DIAGUITA' 
  | 'MAPUCHE' 
  | 'QUECHUA' 
  | 'RAPA NUI' 
  | 'YAGÁN' 
  | 'NINGUNA' 
  | '';

export type ConsentimientoType = 'ACEPTO' | 'RECHAZO' | '';

export interface FormDatos {
  procedencia: string;
  motivoExamen: string;
  
  // Paciente split names
  nombre: string;
  apellido1: string;
  apellido2: string;
  
  sexo: SexoType;
  rut: string;
  direccion: string;
  codigoSurVih: string;
  folioSigges: string;
  genero: GeneroType;
  nacionalidad: string;
  etnia: EtniaType;
  telefono: string; // 8 digits (e.g. 12345678)
  
  embarazada: 'SI' | 'NO' | '';
  edadGestacional: string; // empty if pregnant is NO
  
  // Clave Identificatoria (auto-calculated but can be displayed)
  fechaNacimiento: string; // YYYY-MM-DD
  
  fechaSolicitud: string; // YYYY-MM-DD
  
  // Profesional Solicitante
  profesionalCargo: string; // Matrona, Matrón, etc.
  profesionalNombre: string; // nombre + 2 apellidos
  
  consentimiento: ConsentimientoType;
  fechaConsentimiento: string; // YYYY-MM-DD
}

export interface OmittedFields {
  procedencia: boolean;
  motivoExamen: boolean;
  nombre: boolean;
  apellido1: boolean;
  apellido2: boolean;
  rut: boolean;
  direccion: boolean;
  codigoSurVih: boolean;
  folioSigges: boolean;
  nacionalidad: boolean;
  telefono: boolean;
  edadGestacional: boolean;
  profesionalNombre: boolean;
}

export const OMITTED_FIELDS_DEFAULT: OmittedFields = {
  procedencia: false,
  motivoExamen: false,
  nombre: false,
  apellido1: false,
  apellido2: false,
  rut: false,
  direccion: false,
  codigoSurVih: false,
  folioSigges: false,
  nacionalidad: false,
  telefono: false,
  edadGestacional: false,
  profesionalNombre: false,
};

export const FORM_DATOS_DEFAULT: FormDatos = {
  procedencia: '',
  motivoExamen: '',
  nombre: '',
  apellido1: '',
  apellido2: '',
  sexo: '',
  rut: '',
  direccion: '',
  codigoSurVih: '',
  folioSigges: '',
  genero: '',
  nacionalidad: '',
  etnia: '',
  telefono: '',
  embarazada: '',
  edadGestacional: '',
  fechaNacimiento: '',
  fechaSolicitud: new Date().toISOString().split('T')[0],
  profesionalCargo: '',
  profesionalNombre: '',
  consentimiento: '',
  fechaConsentimiento: new Date().toISOString().split('T')[0],
};
