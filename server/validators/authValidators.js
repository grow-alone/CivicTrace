import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(3, 'Email wajib diisi.')
  .max(254, 'Email terlalu panjang.')
  .email('Format email tidak valid.')
  .transform((value) => value.toLowerCase());

const password = z
  .string()
  .min(8, 'Password minimal 8 karakter.')
  .max(128, 'Password maksimal 128 karakter.');

export const loginSchema = z.object({
  email_or_username: z
    .string()
    .trim()
    .min(3, 'Email atau username minimal 3 karakter.')
    .max(254, 'Email atau username terlalu panjang.'),
  password: z.string().min(1, 'Password wajib diisi.').max(128, 'Password terlalu panjang.'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 karakter.')
    .max(80, 'Nama maksimal 80 karakter.'),
  email,
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9._-]{3,32}$/, 'Username 3-32 karakter: huruf, angka, titik, garis bawah, strip.')
    .optional(),
  password,
});

export const forgotPasswordSchema = z.object({
  email_or_username: z
    .string()
    .trim()
    .min(3, 'Email atau username minimal 3 karakter.')
    .max(254, 'Email atau username terlalu panjang.'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Token reset tidak valid.').max(256, 'Token reset tidak valid.'),
  password,
});

