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
  { id: 'ws-genial', name: 'Genial Studio', slug: 'genial-studio', plan: 'pro' },
  { id: 'ws-labs', name: 'Genial Labs', slug: 'genial-labs', plan: 'enterprise' },
];

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'API key rotated',
    description: 'Production webhook signing secret was rotated by Ada Lovelace.',
    createdAt: '2026-11-28T06:10:00Z',
    read: false,
    href: '/settings/api-keys',
  },
  {
    id: 'n-2',
    title: 'Weekly digest ready',
    description: 'Workspace uptime remained at 99.99% across all regions.',
    createdAt: '2026-11-27T18:00:00Z',
    read: true,
    href: '/dashboard',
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
  activeWorkspaceId: 'ws-genial',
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
      activeWorkspaceId: 'ws-genial',
      notifications: DEFAULT_NOTIFICATIONS,
    });
  },
}));
