export type FavoriteContact = {
  id: string;
  deviceContactId: string;
  name: string;
  phoneNumber: string;
  relation: string;
  avatarUri?: string;
  order: number;
};

export type EmergencyContact = {
  deviceContactId: string;
  name: string;
  phoneNumber: string;
};
