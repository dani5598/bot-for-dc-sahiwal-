/**
 * Validation schemas shared by the admin API routes.
 *
 * Create schemas require the essentials; update schemas are the same fields
 * made optional, so a PATCH can carry a single field.
 */
import { z } from "zod";

const LANGUAGE = z.enum(["EN", "UR", "PA"]);

// --- Knowledge base ---------------------------------------------------------

export const knowledgeCreateSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only."),
  category: z.string().min(2).max(80),
  question: z.string().min(5).max(500),
  answer: z.string().min(10).max(8000),
  keywords: z.array(z.string().min(1).max(60)).max(40).default([]),
  language: LANGUAGE.default("EN"),
  isActive: z.boolean().default(true),
  isFaq: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const knowledgeUpdateSchema = knowledgeCreateSchema.partial();

// --- Departments ------------------------------------------------------------

export const departmentCreateSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only."),
  name: z.string().min(2).max(160),
  nameUr: z.string().max(160).optional(),
  namePa: z.string().max(160).optional(),
  description: z.string().max(2000).optional(),
  headTitle: z.string().max(160).optional(),
  headName: z.string().max(160).optional(),
  phone: z.string().max(40).optional(),
  email: z.string().email().max(160).optional().or(z.literal("")),
  location: z.string().max(300).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const departmentUpdateSchema = departmentCreateSchema.partial();

// --- Services ---------------------------------------------------------------

export const serviceCreateSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only."),
  title: z.string().min(2).max(200),
  titleUr: z.string().max(200).optional(),
  titlePa: z.string().max(200).optional(),
  description: z.string().min(5).max(3000),
  descriptionUr: z.string().max(3000).optional(),
  descriptionPa: z.string().max(3000).optional(),
  procedure: z.string().max(6000).optional(),
  documents: z.array(z.string().min(1).max(300)).max(30).default([]),
  fee: z.string().max(200).optional(),
  processingTime: z.string().max(200).optional(),
  departmentId: z.string().cuid().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const serviceUpdateSchema = serviceCreateSchema.partial();

// --- Announcements ----------------------------------------------------------

export const announcementCreateSchema = z.object({
  title: z.string().min(3).max(240),
  titleUr: z.string().max(240).optional(),
  titlePa: z.string().max(240).optional(),
  body: z.string().min(5).max(8000),
  bodyUr: z.string().max(8000).optional(),
  bodyPa: z.string().max(8000).optional(),
  type: z.enum(["NOTICE", "PRESS_RELEASE", "EMERGENCY", "HOLIDAY", "GENERAL"]).default("GENERAL"),
  isPublished: z.boolean().default(true),
  isPinned: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  publishedAt: z.coerce.date().optional(),
  scheduledAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
});

export const announcementUpdateSchema = announcementCreateSchema.partial();

// --- Downloadable forms -----------------------------------------------------

export const formCreateSchema = z.object({
  title: z.string().min(2).max(240),
  titleUr: z.string().max(240).optional(),
  titlePa: z.string().max(240).optional(),
  description: z.string().max(1000).optional(),
  descriptionUr: z.string().max(1000).optional(),
  fileUrl: z.string().min(1).max(500),
  fileName: z.string().min(1).max(200),
  mimeType: z.string().max(120).default("application/pdf"),
  category: z.string().min(2).max(80),
  isActive: z.boolean().default(true),
});

export const formUpdateSchema = formCreateSchema.partial();

// --- Emergency contacts -----------------------------------------------------

export const emergencyContactCreateSchema = z.object({
  name: z.string().min(2).max(160),
  nameUr: z.string().max(160).optional(),
  namePa: z.string().max(160).optional(),
  phone: z.string().min(2).max(40),
  altPhone: z.string().max(40).optional(),
  category: z.string().min(2).max(80),
  description: z.string().max(1000).optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const emergencyContactUpdateSchema = emergencyContactCreateSchema.partial();

// --- Users ------------------------------------------------------------------

export const userCreateSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  password: z.string().min(8).max(128),
  role: z.enum(["CITIZEN", "EDITOR", "OPERATOR", "ADMIN", "SUPER_ADMIN"]).default("EDITOR"),
  phone: z.string().max(40).optional(),
  language: LANGUAGE.default("EN"),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  role: z.enum(["CITIZEN", "EDITOR", "OPERATOR", "ADMIN", "SUPER_ADMIN"]).optional(),
  phone: z.string().max(40).optional(),
  language: LANGUAGE.optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(128).optional(),
});

// --- Settings ---------------------------------------------------------------

export const settingUpsertSchema = z.object({
  key: z.string().min(2).max(120),
  value: z.unknown(),
  group: z.string().max(60).default("general"),
  label: z.string().max(200).optional(),
});

export const settingsBulkSchema = z.object({
  settings: z.array(settingUpsertSchema).min(1).max(100),
});

// --- Notifications ----------------------------------------------------------

export const notificationCreateSchema = z.object({
  channel: z.enum(["EMAIL", "SMS", "WHATSAPP", "PUSH"]),
  to: z.string().min(3).max(200),
  subject: z.string().max(240).optional(),
  body: z.string().min(1).max(4000),
  userId: z.string().cuid().optional(),
});

// --- Complaints -------------------------------------------------------------

export const complaintUpdateSchema = z.object({
  status: z.enum(["RECEIVED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED", "REJECTED"]).optional(),
  department: z.string().max(120).optional(),
});

// --- AI training ------------------------------------------------------------

export const trainingReviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  notes: z.string().max(1000).optional(),
});
