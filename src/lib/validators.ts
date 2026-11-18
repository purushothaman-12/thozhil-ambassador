import { z } from 'zod';

// =============================================================================
// ENUMS & PRIMITIVE SCHEMAS
// =============================================================================

export const roleEnum = z.enum([
  'STUDENT',
  'AMBASSADOR',
  'MENTOR',
  'COLLEGE_ADMIN',
  'PROGRAM_ADMIN',
  'SUPER_ADMIN',
]);

export const taskStatusEnum = z.enum([
  'DRAFT',
  'ACTIVE',
  'ARCHIVED',
  'COMPLETED',
]);

export const submissionStatusEnum = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED',
  'REVISION_REQUESTED',
]);

export const evidenceTypeEnum = z.enum([
  'LINK',
  'FILE',
  'IMAGE',
  'TEXT',
  'GITHUB_REPO',
]);

export const pointsTypeEnum = z.enum([
  'EARNED',
  'REDEEMED',
  'ADJUSTED',
  'PENALTY',
]);

export const eventTypeEnum = z.enum([
  'WORKSHOP',
  'WEBINAR',
  'HACKATHON',
  'BOOTCAMP',
  'MEETUP',
  'OTHER',
]);

export const eventStatusEnum = z.enum([
  'UPCOMING',
  'ONGOING',
  'COMPLETED',
  'CANCELLED',
]);

export const notificationTypeEnum = z.enum([
  'SYSTEM',
  'TASK_UPDATE',
  'SUBMISSION_UPDATE',
  'POINTS_AWARDED',
  'BADGE_EARNED',
  'EVENT_REMINDER',
  'CERTIFICATE_ISSUED',
  'SUPPORT_TICKET',
]);

export const dataRequestTypeEnum = z.enum([
  'EXPORT',
  'DELETION',
  'CORRECTION',
  'ACCESS',
]);

export const dataRequestStatusEnum = z.enum([
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'REJECTED',
]);

export const consentTypeEnum = z.enum([
  'TERMS_OF_SERVICE',
  'PRIVACY_POLICY',
  'COOKIE_POLICY',
  'MARKETING_COMMUNICATIONS',
]);

export const supportTicketStatusEnum = z.enum([
  'OPEN',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
]);

export const supportTicketPriorityEnum = z.enum([
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT',
]);

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validates either an email address or a valid international/national phone number.
 */
export const identifierSchema = z
  .string()
  .trim()
  .min(3, 'Identifier is required')
  .max(255, 'Identifier cannot exceed 255 characters')
  .refine((val) => {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const cleanedPhone = val.replace(/[\s\-().]/g, '');
    const isPhone = /^\+?[1-9]\d{7,14}$/.test(cleanedPhone);
    return isEmail || isPhone;
  }, 'Identifier must be a valid email address or phone number');

// =============================================================================
// AUTH & OTP SCHEMAS
// =============================================================================

export const sendOtpSchema = z.object({
  identifier: identifierSchema,
  channel: z.enum(['EMAIL', 'SMS', 'AUTO']).default('AUTO'),
});

export const verifyOtpSchema = z.object({
  identifier: identifierSchema,
  otp: z
    .string()
    .trim()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must contain numeric digits only'),
});

export const resendOtpSchema = z.object({
  identifier: identifierSchema,
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;

// =============================================================================
// ONBOARDING & PROFILE SCHEMAS
// =============================================================================

export const onboardingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z.string().trim().email('Invalid email address').optional(),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Invalid phone number format')
    .optional(),
  collegeId: z.string().trim().min(1, 'College selection is required'),
  departmentId: z.string().trim().min(1, 'Department selection is required'),
  yearOfStudy: z
    .coerce
    .number()
    .int('Year of study must be an integer')
    .min(1, 'Year of study must be between 1 and 5')
    .max(5, 'Year of study must be between 1 and 5')
    .optional(),
  referralCode: z
    .string()
    .trim()
    .max(50)
    .optional()
    .nullable(),
  avatarUrl: z
    .string()
    .trim()
    .url('Invalid avatar URL')
    .optional()
    .nullable(),
  acceptedTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service to proceed' }),
  }),
  acceptedPrivacy: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Privacy Policy to proceed' }),
  }),
  marketingConsent: z.boolean().default(false),
});

export const socialLinksSchema = z.object({
  github: z.string().trim().url('Invalid GitHub URL').optional().or(z.literal('')).nullable(),
  linkedin: z.string().trim().url('Invalid LinkedIn URL').optional().or(z.literal('')).nullable(),
  twitter: z.string().trim().url('Invalid Twitter/X URL').optional().or(z.literal('')).nullable(),
  portfolio: z.string().trim().url('Invalid Portfolio URL').optional().or(z.literal('')).nullable(),
});

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .optional(),
  avatarUrl: z.string().trim().url('Invalid avatar URL').optional().nullable(),
  collegeId: z.string().trim().min(1).optional(),
  departmentId: z.string().trim().min(1).optional(),
  bio: z
    .string()
    .trim()
    .max(1000, 'Bio cannot exceed 1000 characters')
    .optional()
    .nullable(),
  socialLinks: socialLinksSchema.optional().nullable(),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Invalid phone number format')
    .optional(),
  yearOfStudy: z
    .coerce
    .number()
    .int()
    .min(1)
    .max(5)
    .optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

// =============================================================================
// TASK SCHEMAS
// =============================================================================

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(slugRegex, 'Slug must be lowercase alphanumeric with hyphens (e.g. build-a-bot)')
    .optional(),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters'),
  instructions: z.string().trim().optional().nullable(),
  points: z
    .coerce
    .number()
    .int('Points must be an integer')
    .min(0, 'Points cannot be negative')
    .default(0),
  status: taskStatusEnum.default('ACTIVE'),
  deadline: z.coerce.date().optional().nullable(),
  maxSubmissions: z
    .coerce
    .number()
    .int()
    .positive('Max submissions must be greater than zero')
    .optional()
    .nullable(),
  categoryId: z.string().trim().min(1).optional().nullable(),
  campaignId: z.string().trim().min(1).optional().nullable(),
  collegeId: z.string().trim().min(1).optional().nullable(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const taskFilterSchema = z.object({
  categoryId: z.string().optional(),
  campaignId: z.string().optional(),
  collegeId: z.string().optional(),
  status: taskStatusEnum.optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskFilterInput = z.infer<typeof taskFilterSchema>;

// =============================================================================
// SUBMISSION & EVIDENCE SCHEMAS
// =============================================================================

export const submissionEvidenceSchema = z.object({
  type: evidenceTypeEnum.default('LINK'),
  url: z
    .string()
    .trim()
    .min(1, 'Evidence URL is required')
    .refine((val) => {
      if (val.startsWith('data:') || val.startsWith('blob:')) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Evidence URL must be a valid HTTP/HTTPS URL or data URL'),
  description: z.string().trim().max(500).optional().nullable(),
  fileKey: z.string().trim().optional().nullable(),
  fileSize: z.coerce.number().int().positive().optional().nullable(),
  mimeType: z.string().trim().optional().nullable(),
});

export const createSubmissionSchema = z.object({
  taskId: z.string().trim().min(1, 'Task ID is required'),
  notes: z
    .string()
    .trim()
    .max(2000, 'Notes cannot exceed 2000 characters')
    .optional()
    .nullable(),
  evidence: z
    .array(submissionEvidenceSchema)
    .min(1, 'At least one piece of evidence is required'),
});

export const updateSubmissionSchema = z.object({
  notes: z
    .string()
    .trim()
    .max(2000, 'Notes cannot exceed 2000 characters')
    .optional()
    .nullable(),
  evidence: z.array(submissionEvidenceSchema).optional(),
});

export const reviewSubmissionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'REVISION_REQUESTED']),
  feedback: z
    .string()
    .trim()
    .max(2000, 'Feedback cannot exceed 2000 characters')
    .optional()
    .nullable(),
  awardedPoints: z
    .coerce
    .number()
    .int('Points must be an integer')
    .min(0, 'Awarded points cannot be negative')
    .optional(),
});

export type SubmissionEvidenceInput = z.infer<typeof submissionEvidenceSchema>;
export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;
export type UpdateSubmissionInput = z.infer<typeof updateSubmissionSchema>;
export type ReviewSubmissionInput = z.infer<typeof reviewSubmissionSchema>;

// =============================================================================
// ADMIN ACTION SCHEMAS
// =============================================================================

export const updateUserRoleSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
  role: roleEnum,
});

export const updateUserStatusSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
});

export const adjustPointsSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
  points: z
    .coerce
    .number()
    .int('Points adjustment must be an integer')
    .refine((p) => p !== 0, 'Points adjustment cannot be 0'),
  type: pointsTypeEnum.default('ADJUSTED'),
  reason: z
    .string()
    .trim()
    .min(3, 'Reason must be at least 3 characters')
    .max(500, 'Reason cannot exceed 500 characters'),
  submissionId: z.string().trim().optional().nullable(),
});

export const createBadgeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Badge name must be at least 2 characters')
    .max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(slugRegex, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters')
    .max(500),
  iconUrl: z.string().trim().url('Badge icon must be a valid URL'),
  pointsRequirement: z
    .coerce
    .number()
    .int()
    .min(0)
    .default(0),
  criteria: z.string().trim().optional().nullable(),
});

export const updateBadgeSchema = createBadgeSchema.partial();

export const awardBadgeSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
  badgeId: z.string().trim().min(1, 'Badge ID is required'),
});

export const createCampaignSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Campaign title must be at least 3 characters')
    .max(200),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(slugRegex, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().trim().optional().nullable(),
  bannerUrl: z.string().trim().url('Invalid banner URL').optional().nullable(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  isActive: z.boolean().default(true),
}).refine((data) => data.endDate > data.startDate, {
  message: 'End date must be after start date',
  path: ['endDate'],
});

export const updateCampaignSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  slug: z.string().trim().min(3).max(200).regex(slugRegex).optional(),
  description: z.string().trim().optional().nullable(),
  bannerUrl: z.string().trim().url().optional().nullable(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});

export const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Event title must be at least 3 characters')
    .max(200),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(slugRegex, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters'),
  type: eventTypeEnum.default('WORKSHOP'),
  status: eventStatusEnum.default('UPCOMING'),
  bannerUrl: z.string().trim().url('Invalid banner URL').optional().nullable(),
  location: z.string().trim().optional().nullable(),
  meetingLink: z.string().trim().url('Invalid meeting link').optional().nullable(),
  isVirtual: z.boolean().default(true),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  maxSeats: z
    .coerce
    .number()
    .int()
    .positive('Max seats must be greater than zero')
    .optional()
    .nullable(),
  collegeId: z.string().trim().min(1).optional().nullable(),
}).refine((data) => data.endDate >= data.startDate, {
  message: 'End date must be after or equal to start date',
  path: ['endDate'],
});

export const updateEventSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  slug: z.string().trim().min(3).max(200).regex(slugRegex).optional(),
  description: z.string().trim().min(10).optional(),
  type: eventTypeEnum.optional(),
  status: eventStatusEnum.optional(),
  bannerUrl: z.string().trim().url().optional().nullable(),
  location: z.string().trim().optional().nullable(),
  meetingLink: z.string().trim().url().optional().nullable(),
  isVirtual: z.boolean().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  maxSeats: z.coerce.number().int().positive().optional().nullable(),
  collegeId: z.string().trim().min(1).optional().nullable(),
});

export const issueCertificateSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
  title: z
    .string()
    .trim()
    .min(3, 'Certificate title must be at least 3 characters')
    .max(200),
  description: z.string().trim().optional().nullable(),
  certificateNumber: z.string().trim().optional(),
  pdfUrl: z.string().trim().url('Invalid PDF URL').optional().nullable(),
  metadata: z.string().optional().nullable(),
});

export const createCollegeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'College name must be at least 2 characters')
    .max(200),
  code: z
    .string()
    .trim()
    .min(2)
    .max(20)
    .toUpperCase()
    .optional()
    .nullable(),
  district: z.string().trim().optional().nullable(),
  state: z.string().trim().default('Tamil Nadu'),
  address: z.string().trim().optional().nullable(),
  website: z.string().trim().url('Invalid website URL').optional().nullable(),
});

export const updateCollegeSchema = createCollegeSchema.partial();

export const createDepartmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Department name must be at least 2 characters')
    .max(100),
  code: z
    .string()
    .trim()
    .min(1)
    .max(20)
    .toUpperCase()
    .optional()
    .nullable(),
  collegeId: z.string().trim().min(1, 'College ID is required'),
});

export const dataRequestProcessSchema = z.object({
  requestId: z.string().trim().min(1, 'Data request ID is required'),
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'REJECTED']),
  responseFileUrl: z
    .string()
    .trim()
    .url('Invalid response file URL')
    .optional()
    .nullable(),
  details: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .nullable(),
});

export const updateSystemSettingSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, 'Setting key is required')
    .max(100),
  value: z.string(),
  description: z.string().trim().max(500).optional().nullable(),
  isPublic: z.boolean().default(false),
});

export const auditLogFilterSchema = z.object({
  userId: z.string().optional(),
  action: z.string().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
export type AdjustPointsInput = z.infer<typeof adjustPointsSchema>;
export type CreateBadgeInput = z.infer<typeof createBadgeSchema>;
export type UpdateBadgeInput = z.infer<typeof updateBadgeSchema>;
export type AwardBadgeInput = z.infer<typeof awardBadgeSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type IssueCertificateInput = z.infer<typeof issueCertificateSchema>;
export type CreateCollegeInput = z.infer<typeof createCollegeSchema>;
export type UpdateCollegeInput = z.infer<typeof updateCollegeSchema>;
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type DataRequestProcessInput = z.infer<typeof dataRequestProcessSchema>;
export type UpdateSystemSettingInput = z.infer<typeof updateSystemSettingSchema>;
export type AuditLogFilterInput = z.infer<typeof auditLogFilterSchema>;
