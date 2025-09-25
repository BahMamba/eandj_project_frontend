// 🔹 Pour la création / mise à jour d'un utilisateur (DTO)
export interface UserDTO {
  username: string;
  email: string;
  phoneNumber?: string;
}

// 🔹 Réponse utilisateur renvoyée par le backend
export interface UserResponseDTO {
  id: number;
  username: string;
  email: string;
  phoneNumber?: string;
  role: string;
  firstLogin?: boolean; 
}

// 🔹 Pour le changement de mot de passe au premier login
export interface UserPasswordDTO {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
