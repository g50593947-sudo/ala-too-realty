import { z } from "zod";
import { PROPERTY_TYPES, type PropertyType } from "./site";
import { FLOOR_TYPES, FURNITURE, HOUSING_CLASSES, SERIES } from "./options";

export const phoneSchema = z
  .string()
  .trim()
  .refine((v) => {
    const digits = v.replace(/\D/g, "");
    return digits.length >= 9 && digits.length <= 15;
  }, "Укажите корректный номер телефона, например +996 555 123 456");

export const LEAD_KINDS = ["contact", "viewing", "sell", "pick", "agent"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

export const LEAD_KIND_LABELS: Record<LeadKind, string> = {
  contact: "Обратная связь",
  viewing: "Запись на просмотр",
  sell: "Продать или сдать",
  pick: "Подбор недвижимости",
  agent: "Связь с риелтором",
};

export const leadSchema = z.object({
  kind: z.enum(LEAD_KINDS),
  name: z.string().trim().min(2, "Введите имя (минимум 2 символа)").max(80, "Слишком длинное имя"),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || z.string().email().safeParse(v).success, "Укажите корректный e-mail"),
  message: z.string().trim().max(2000, "Сообщение слишком длинное").optional(),
  propertyId: z.coerce.number().int().positive().optional(),
  details: z.record(z.string().max(300)).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Необходимо согласие на обработку данных" }) }),
  // Ловушка для ботов: поле должно оставаться пустым
  website: z.string().max(0).optional(),
});

export type LeadInput = z.input<typeof leadSchema>;

export const propertySchema = z.object({
  title: z.string().trim().min(5, "Минимум 5 символов").max(160),
  slug: z
    .string()
    .trim()
    .max(90)
    .regex(/^[a-z0-9-]*$/, "Только латиница в нижнем регистре, цифры и дефис")
    .optional(),
  type: z.enum(PROPERTY_TYPES.map((t) => t.value) as [PropertyType, ...PropertyType[]]),
  district: z.string().trim().min(2, "Укажите район"),
  address: z.string().trim().min(3, "Укажите адрес").max(200),
  priceUsd: z.coerce.number({ invalid_type_error: "Введите число" }).int().positive("Цена должна быть больше нуля"),
  priceKgs: z.number().int().positive().nullable(),
  rooms: z.coerce.number().int().min(0).max(50).optional(),
  area: z.coerce.number({ invalid_type_error: "Введите число" }).positive("Площадь должна быть больше нуля"),
  landArea: z.coerce.number().min(0).optional(),
  floor: z.coerce.number().int().min(-5).max(200).optional(),
  floorsTotal: z.coerce.number().int().min(1).max(200).optional(),
  yearBuilt: z.coerce.number().int().min(1900).max(2100).optional(),
  condition: z.string().trim().max(120).optional(),
  floorType: z.enum(FLOOR_TYPES).optional(),
  housingClass: z.enum(HOUSING_CLASSES).optional(),
  furniture: z.enum(FURNITURE).optional(),
  series: z.enum(SERIES).optional(),
  complex: z.string().trim().max(120).optional(),
  completion: z.string().trim().max(120).optional(),
  description: z.string().trim().min(20, "Опишите объект подробнее (минимум 20 символов)").max(8000),
  features: z.array(z.string().trim().min(1).max(80)).max(40),
  images: z
    .array(
      z
        .string()
        .trim()
        .refine((v) => /^https:\/\/\S+$/.test(v) || /^\/api\/uploads\/[\w.-]+$/.test(v), "Каждая строка должна быть ссылкой https:// на изображение"),
    )
    .min(1, "Добавьте хотя бы одну фотографию")
    .max(30),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  featured: z.boolean(),
  isDemo: z.boolean(),
  status: z.enum(["active", "hidden", "sold"]),
  agentId: z.coerce.number().int().positive().optional(),
}).refine((d) => !d.floor || !d.floorsTotal || d.floor <= d.floorsTotal, {
  path: ["floor"],
  message: "Этаж не может быть выше, чем этажей в доме",
});

export type PropertyInput = z.infer<typeof propertySchema>;
