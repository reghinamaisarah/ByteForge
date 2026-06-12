import {z} from 'zod';

export const loginSchema = z.object({
    email: z.string().email("Email is required!"),
    password: z.string().min(1, "Password is required!"),
});

export const signupSchema = z
  .object({
    name: z.string().min(1, "First name is required!"),
    email: z.string().email("Email is required!"),
    password: z.string().min(6, "Password is required!"),
    confirmPassword: z.string().min(6, "Password is required!"),
}).refine(
    (data) => {
      return data.confirmPassword === data.password;
    },
    {
      message: "Password do not match!",
      path: ["confirmPassword"],
    },
  );

export const forgotPasswordSchema = z.object({
    email: z.string().email("Email is required!"),
  });
  
export const newPasswordSchema = z
    .object({
      password: z.string().min(6, "Password is required!"),
      confirmPassword: z.string().min(6, "Confirmation password is required!"),
    })
    .refine(
      (data) => {
        return data.confirmPassword === data.password;
      },
      {
        message: "Password do not match!",
        path: ["confirmPassword"],
      },
    );
    
    export const UpdateProfileSchema = z.object({
      name: z.string().min(1, { message: "Name is required" }),
      nickname: z.string().min(1, { message: "Nickname is required" }),
      email: z.string().email({ message: "Invalid email address" }),
      aboutMe: z.string().min(1, { message: "About me is required" }),
    });

    const optionalTrimmedString = (maxLen: number, message: string) =>
      z
        .string()
        .trim()
        .optional()
        .refine(
          (val) => val === undefined || val === '' || val.length <= maxLen,
          { message }
        );
    
    // Helper: Phone validation (+62 / 08)
    const waNumber = z
      .string()
      .trim()
      .optional()
      .refine(
        (val) =>
          !val || /^(\+62|08)\d{7,13}$/.test(val),
        { message: "Invalid phone number format. Use +62 or 08 format." }
      );
    
    // Helper: Gender validation
    const gender = z
      .string()
      .trim()
      .optional()
      .refine(
        (val) =>
          !val || ['Male', 'Female'].includes(val),
        { message: "Gender must be either 'Male' or 'Female'" }
      );
    
    // Helper: Date validation
    const dateOfBirth = z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || !isNaN(Date.parse(val)),
        { message: "Invalid date format for date of birth" }
      );
    
    export const UpdatePersonalInfoSchema = z
      .object({
        waNumber,
        domicile: optionalTrimmedString(100, "Domicile must be 100 characters or less"),
        dateOfBirth,
        gender,
        currentJob: optionalTrimmedString(100, "Job title must be 100 characters or less"),
        currentCompany: optionalTrimmedString(100, "Company name must be 100 characters or less"),
      })
      .refine(
        (data) =>
          data.waNumber ||
          data.domicile ||
          data.dateOfBirth ||
          data.gender ||
          data.currentJob ||
          data.currentCompany,
        {
          message: "At least one field must be filled in",
          path: ["form"],
        }
      )
    
  
      const nullableUrl = z
      .string()
      .trim()
      .nullable()
      .optional()  // Membolehkan nilai kosong
      .refine(
        (val) => val === '' || val === null  || z.string().url().safeParse(val).success, // Validasi jika bukan kosong atau URL yang valid
        { message: 'Invalid URL' }
      );
    
    export const UpdateProfileLinksSchema = z.object({
      linkedin: nullableUrl,
      githubProfile: nullableUrl,
      instagram: nullableUrl,
      otherPortfolios: nullableUrl,
    });
    export const UpdateAccountSchema = z.object({
      newPassword: z.string().min(6),
      confirmPassword: z.string().min(6)
    }).refine((data) => data.newPassword === data.confirmPassword, {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    });
    
    export const DeleteAccountSchema = z.object({
      deleteReason: z.string().min(3, "Reason is required!"),
      deleteEmail: z.string().email("Email is required!"),
      deletePassword: z.string().min(6),
    });

      export const emailSchema = z.object({
    email: z.string().email("Email is required!"),
  });