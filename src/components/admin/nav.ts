import {
  LayoutDashboard,
  BookOpen,
  Building2,
  ClipboardList,
  Megaphone,
  HelpCircle,
  FileDown,
  Siren,
  Users,
  BarChart3,
  Star,
  Bell,
  MessagesSquare,
  GraduationCap,
  Languages,
  Settings,
  ShieldAlert,
  ScrollText,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Permission } from "@/lib/rbac";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  description: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/**
 * Administration console navigation. Each entry declares the permission it
 * needs, so the sidebar renders exactly what the signed-in role can actually
 * open — the API enforces the same permission independently.
 */
export const ADMIN_NAV: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        icon: LayoutDashboard,
        permission: "analytics.read",
        description: "Daily activity, satisfaction and response times",
      },
      {
        href: "/admin/analytics",
        label: "Analytics",
        icon: BarChart3,
        permission: "analytics.read",
        description: "Usage, languages and most requested services",
      },
    ],
  },
  {
    title: "Content",
    items: [
      {
        href: "/admin/knowledge",
        label: "Knowledge Base",
        icon: BookOpen,
        permission: "content.read",
        description: "The answers the assistant is grounded in",
      },
      {
        href: "/admin/faqs",
        label: "FAQs",
        icon: HelpCircle,
        permission: "content.read",
        description: "Knowledge entries published as public FAQs",
      },
      {
        href: "/admin/departments",
        label: "Departments",
        icon: Building2,
        permission: "content.read",
        description: "Sections and offices of DC Office Sahiwal",
      },
      {
        href: "/admin/services",
        label: "Services",
        icon: ClipboardList,
        permission: "content.read",
        description: "Procedures, documents, fees and timelines",
      },
      {
        href: "/admin/announcements",
        label: "Announcements",
        icon: Megaphone,
        permission: "content.read",
        description: "Notices, press releases and emergency alerts",
      },
      {
        href: "/admin/forms",
        label: "Downloadable Forms",
        icon: FileDown,
        permission: "content.read",
        description: "Application forms citizens can download",
      },
      {
        href: "/admin/emergency-contacts",
        label: "Emergency Contacts",
        icon: Siren,
        permission: "content.read",
        description: "Helplines shown to citizens",
      },
    ],
  },
  {
    title: "Citizens",
    items: [
      {
        href: "/admin/conversations",
        label: "Conversation Logs",
        icon: MessagesSquare,
        permission: "conversations.read",
        description: "Web and WhatsApp transcripts",
      },
      {
        href: "/admin/complaints",
        label: "Complaints",
        icon: ShieldAlert,
        permission: "complaints.manage",
        description: "Complaint queue and routing",
      },
      {
        href: "/admin/feedback",
        label: "Feedback",
        icon: Star,
        permission: "analytics.read",
        description: "Citizen satisfaction ratings and comments",
      },
      {
        href: "/admin/notifications",
        label: "Notifications",
        icon: Bell,
        permission: "content.read",
        description: "Queued and sent messages",
      },
    ],
  },
  {
    title: "Assistant",
    items: [
      {
        href: "/admin/training",
        label: "AI Training",
        icon: GraduationCap,
        permission: "training.upload",
        description: "Upload notifications, SOPs and circulars",
      },
      {
        href: "/admin/languages",
        label: "Language Management",
        icon: Languages,
        permission: "settings.manage",
        description: "Enabled languages and defaults",
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        href: "/admin/users",
        label: "Users",
        icon: Users,
        permission: "users.manage",
        description: "Staff accounts and roles",
      },
      {
        href: "/admin/audit",
        label: "Audit Log",
        icon: ScrollText,
        permission: "audit.read",
        description: "Who changed what, and when",
      },
      {
        href: "/admin/settings",
        label: "Settings",
        icon: Settings,
        permission: "settings.manage",
        description: "Office details and assistant behaviour",
      },
    ],
  },
];
