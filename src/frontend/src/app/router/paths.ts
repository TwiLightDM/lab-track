export const paths = {
  login: { route: "/login", url: () => "/login" },

  home: { route: "/", url: () => "/" },

  profile: { route: "/profile", url: () => "/profile" },

  users: { route: "/users", url: () => "/users" },

  equipment: { route: "/equipment", url: () => "/equipment" },

  equipmentDetail: {
    route: "/equipment/:id",
    url: (id: number) => `/equipment/${id}`,
  },

  managementSection: {
    route: `${"/management"}/:section`,
    url: (section: string) => `${"/management"}/${section}`,
  },
};
