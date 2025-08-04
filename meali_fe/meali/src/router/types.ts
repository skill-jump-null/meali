export interface RouteConfig {
  path: string;
  name: string;
  element: React.ComponentType;
  protected?: boolean;
}

export const routes = {
  home: '/',
  notices: '/notices',
  noticeCreate: '/notices/create',
  noticeEdit: (id: string) => `/notices/${id}/edit`,
} as const;

export type RoutePaths = (typeof routes)[keyof typeof routes] | string;
