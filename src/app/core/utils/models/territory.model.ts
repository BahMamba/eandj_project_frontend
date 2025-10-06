// src/app/utils/models/territoire.model.ts
export interface TerritoireDTO {
  responsableId: number;
  nom: string;
  polygoneJson: string;
  responsable: string;
}

export interface TerritoireResponseDTO {
  id: number;
  nom: string;
  polygoneJson: string;
  responsable: string;
}