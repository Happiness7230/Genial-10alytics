import { create } from 'zustand';

export interface WorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  plan: 'free' | 'pro' | 'enterprise';
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  href?: string | undefined;
}

const DEFAULT_WORKSPACES: WorkspaceSummary[] = [
  { id: 'ws-compass', name: 'Capacity Compass', slug: 'capacity-compass', plan: 'enterprise' },
  { id: 'ws-regional', name: 'Regional Health Board', slug: 'regional-board', plan: 'enterprise' },
];

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Waste-Risk alert: South Korea benchmark',
    description: 'Z-scored Waste-Risk Index reached 7.74 in the latest cross-system run.',
    createdAt: '2026-11-28T06:10:00Z',
    read: false,
    href: '/compass/efficiency-levers',
  },
  {
    id: 'n-2',
    title: 'Post-pandemic recovery check',
    description: 'Respiratory illness stabilized at 10.48% while ED 4-hour performance stayed at 67.5%.',
    createdAt: '2026-11-27T18:00:00Z',
    read: true,
    href: '/compass/shock-recovery',
  },
];

export interface UiState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  commandPaletteOpen: boolean;
  shortcutsModalOpen: boolean;
  activeWorkspaceId: string;
  workspaces: WorkspaceSummary[];
  notifications: NotificationItem[];
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setShortcutsModalOpen: (open: boolean) => void;
  setActiveWorkspace: (workspaceId: string) => void;
  addWorkspace: (workspace: WorkspaceSummary) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetUiState: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  commandPaletteOpen: false,
  shortcutsModalOpen: false,
  activeWorkspaceId: 'ws-compass',
  workspaces: DEFAULT_WORKSPACES,
  notifications: DEFAULT_NOTIFICATIONS,
  setSidebarCollapsed: (sidebarCollapsed) => {
    set({ sidebarCollapsed });
  },
  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },
  setMobileSidebarOpen: (mobileSidebarOpen) => {
    set({ mobileSidebarOpen });
  },
  setCommandPaletteOpen: (commandPaletteOpen) => {
    set({ commandPaletteOpen });
  },
  setShortcutsModalOpen: (shortcutsModalOpen) => {
    set({ shortcutsModalOpen });
  },
  setActiveWorkspace: (activeWorkspaceId) => {
    set({ activeWorkspaceId });
  },
  addWorkspace: (workspace) => {
    set((state) => ({
      workspaces: [...state.workspaces, workspace],
      activeWorkspaceId: workspace.id,
    }));
  },
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  },
  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },
  resetUiState: () => {
    set({
      mobileSidebarOpen: false,
      commandPaletteOpen: false,
      shortcutsModalOpen: false,
      activeWorkspaceId: 'ws-compass',
      notifications: DEFAULT_NOTIFICATIONS,
    });
  },
}));
