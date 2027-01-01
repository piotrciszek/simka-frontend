export interface Team {
  id: number;
  name: string;
  csvTeamName?: string;
  logoPath?: string;
  isActive: boolean;
  createdAt: string;
  owner_username?: string | null;
  userId?: number;
}
