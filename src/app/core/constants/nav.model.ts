export interface NavLink {
  label: string;
  route: string;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export interface NavMenu {
  label: string;
  key: string;
  links: NavLink[];
  groups?: NavGroup[];
}
