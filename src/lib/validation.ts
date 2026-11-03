import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Z]/, "Include at least 1 uppercase letter")
  .regex(/[0-9]/, "Include at least 1 number")
  .regex(/[^A-Za-z0-9]/, "Include at least 1 special character");

export const signUpSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Enter your full name (at least 2 characters)")
      .max(50, "Use 50 characters or fewer"),

    email: z.string().trim().email("Enter a valid email address").max(255),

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
  email: z.string().trim().email("Enter a valid email address"),

  password: z.string().min(1, "Enter your password"),
});

export const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetSchema = z.object({
  password: passwordSchema,
});

/**
 * Phone numbers. Partrove works outside the Philippines, so any number in international format is
 * accepted: "+", a country code and the rest of the number, 8 to 15 digits in all (E.164).
 * Philippine local mobile numbers (09XXXXXXXXX), which existing shops already use, stay valid.
 * Spaces, hyphens, dots and parentheses people type between digit groups are removed before
 * checking, and the stored value is the compact form so `tel:` and Viber links work.
 */
const PH_LOCAL_MOBILE = /^09\d{9}$/;
const INTERNATIONAL_PHONE = /^\+[1-9]\d{7,14}$/;
const PHONE_FORMAT_MESSAGE = "Use international format, e.g. +63 917 123 4567, or 09XXXXXXXXX";

export function compactPhone(value: string) {
  return value.replace(/[\s().-]/g, "");
}

export function isValidPhone(value: string) {
  const compact = compactPhone(value);
  return PH_LOCAL_MOBILE.test(compact) || INTERNATIONAL_PHONE.test(compact);
}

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
  name: z
    .string()
    .trim()
    .min(3, "Enter your shop name (3–60 characters)")
    .max(60, "Use 60 characters or fewer"),

  description: z.string().trim().max(500).optional().or(z.literal("")),

  address: z
    .string()
    .trim()
    .min(10, "Enter the full address, with street and city (at least 10 characters)")
    .max(200, "Use 200 characters or fewer"),

  phone: z.string().trim().refine(isValidPhone, PHONE_FORMAT_MESSAGE).transform(compactPhone),

  viber_number: z
    .string()
    .trim()
    .refine((value) => value === "" || isValidPhone(value), PHONE_FORMAT_MESSAGE)
    .transform(compactPhone)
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
  name: z
    .string()
    .trim()
    .min(2, "Enter a part name (2–100 characters)")
    .max(100, "Use 100 characters or fewer"),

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

  price: z.coerce
    .number()
    .gt(0, "Enter a price above zero")
    .max(999999.99, "Enter a price below 1,000,000"),

  quantity: z.coerce.number().int("Use a whole number").min(0, "Quantity can’t be negative"),

  low_stock_threshold: z.coerce
    .number()
    .int("Use a whole number")
    .min(0, "Can’t be negative")
    .default(5),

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
