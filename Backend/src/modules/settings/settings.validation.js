import { z } from 'zod';

export const updateSettingsSchema = z.object({
  canteenName: z.string().min(2, 'Canteen Name must be at least 2 characters').optional(),
  ownerName: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email('Invalid email format').optional().nullable().or(z.literal('')),
  gstNumber: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  businessSettings: z.object({
    currency: z.string(),
    taxPercentage: z.coerce.number().min(0).max(100, 'Tax cannot exceed 100%'),
    serviceChargePercentage: z.coerce.number().min(0).max(100),
    defaultOrderStatus: z.string(),
    kitchenAutoRefresh: z.coerce.number().min(10)
  }).optional(),
  receiptSettings: z.object({
    header: z.string().optional().nullable(),
    footer: z.string().optional().nullable(),
    showLogo: z.boolean(),
    showGST: z.boolean(),
    showQR: z.boolean(),
    paperWidth: z.string()
  }).optional(),
  tokenSettings: z.object({
    startNumber: z.coerce.number().min(1),
    autoResetDaily: z.boolean(),
    prefix: z.string().optional().nullable(),
    maxActiveTokens: z.coerce.number().min(1),
    soundEnabled: z.boolean(),
    announcementEnabled: z.boolean()
  }).optional(),
  notificationSettings: z.object({
    email: z.boolean(),
    sms: z.boolean(),
    browser: z.boolean(),
    lowStock: z.boolean(),
    paymentAlerts: z.boolean(),
    orderAlerts: z.boolean()
  }).optional(),
  securitySettings: z.object({
    minPasswordLength: z.coerce.number().min(4),
    sessionTimeout: z.coerce.number().min(1),
    rememberLogin: z.boolean(),
    strongPassword: z.boolean(),
    twoFactor: z.boolean()
  }).optional(),
  theme: z.object({
    mode: z.string(),
    primaryColor: z.string(),
    fontSize: z.string()
  }).optional()
});
