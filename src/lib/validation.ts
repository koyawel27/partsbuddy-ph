import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Z]/, "Include at least 1 uppercase letter")
  .regex(/[0-9]/, "Include at least 1 number")
  .regex(/[^A-Za-z0-9]/, "Include at least 1 special character");

export const signUpSchema = z
  .object({
    full_name: z.string().trim().min(2, "Name is too short").max(50, "Max 50 characters"),

    email: z.string().trim().email("Invalid email").max(255),

    password: passwordSchema,

    confirm_password: z.string().min(1, "Confirm your password"),

    role: z.enum(["shop_owner", "customer"], {
      required_error: "Choose an account type",
    }),
  })
  .refine((value) => value.password === value.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Invalid email"),

  password: z.string().min(1, "Required"),
});

export const forgotSchema = z.object({
  email: z.string().trim().email("Invalid email"),
});

export const resetSchema = z.object({
  password: passwordSchema,
});

const phRegex = /^(09\d{9}|\+639\d{9})$/;

export function normalizeFacebookUrl(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";

  if (!trimmed) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);

    const host = url.hostname.toLowerCase().replace(/^www\./, "");

    const isFacebook =
      host === "facebook.com" || host.endsWith(".facebook.com") || host === "fb.com";

    if (!isFacebook) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export const shopStep1Schema = z.object({
  name: z.string().trim().min(3, "3-60 characters").max(60),

  description: z.string().trim().max(500).optional().or(z.literal("")),

  address: z.string().trim().min(10, "10-200 characters").max(200),

  phone: z.string().trim().regex(phRegex, "Use 09XX or +639XX format"),

  viber_number: z
    .string()
    .trim()
    .refine((value) => value === "" || phRegex.test(value), "Use 09XX or +639XX format")
    .optional()
    .or(z.literal("")),

  facebook_url: z
    .string()
    .trim()
    .max(300, "Facebook URL is too long")
    .refine(
      (value) => value === "" || normalizeFacebookUrl(value) !== null,
      "Enter a valid Facebook page URL",
    )
    .optional()
    .or(z.literal("")),
});

export const partSchema = z.object({
  name: z.string().trim().min(2, "2-100 characters").max(100),

  description: z.string().trim().max(500).optional().or(z.literal("")),

  category: z.enum([
    "engine",
    "electrical",
    "body",
    "suspension",
    "brakes",
    "tires",
    "accessories",
    "consumables",
    "other",
  ]),

  brand: z.string().trim().max(60).optional().or(z.literal("")),

  condition: z.enum(["new", "used", "refurbished"]),

  price: z.coerce.number().gt(0, "Must be > 0").max(999999.99, "Too high"),

  quantity: z.coerce.number().int().min(0, "Cannot be negative"),

  low_stock_threshold: z.coerce.number().int().min(0).default(5),

  compatible_models: z.array(z.string()).default([]),
});

export type PartFormValues = z.infer<typeof partSchema>;

export type ShopStep1Values = z.infer<typeof shopStep1Schema>;

export const CATEGORIES = [
  {
    value: "engine",
    label: "Engine",
  },
  {
    value: "electrical",
    label: "Electrical",
  },
  {
    value: "body",
    label: "Body",
  },
  {
    value: "suspension",
    label: "Suspension",
  },
  {
    value: "brakes",
    label: "Brakes",
  },
  {
    value: "tires",
    label: "Tires",
  },
  {
    value: "accessories",
    label: "Accessories",
  },
  {
    value: "consumables",
    label: "Consumables",
  },
  {
    value: "other",
    label: "Other",
  },
] as const;

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export type DayKey = (typeof DAYS)[number];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

export type OperatingHours = Record<
  DayKey,
  {
    closed: boolean;
    open: string;
    close: string;
  }
>;

export const DEFAULT_HOURS: OperatingHours = DAYS.reduce((acc, day) => {
  acc[day] = {
    closed: false,
    open: "09:00",
    close: "18:00",
  };

  return acc;
}, {} as OperatingHours);

export function formatPeso(value: number | string) {
  const number = typeof value === "string" ? Number(value) : value;

  return (
    "₱" +
    number.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
