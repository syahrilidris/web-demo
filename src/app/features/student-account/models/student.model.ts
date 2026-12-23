/** Mock shapes for the student account. Profile keys follow the Magento attribute codes. */

export type ProfileValues = Record<string, string>;

export interface AcademicSubject {
  subject: string;
  grade: string;
}

export interface AcademicEntry {
  id: string;
  education_level: string;
  country_id: string;
  institute_name: string;
  institute_address: string;
  institute_email: string;
  start_year: string;
  end_year: string;
  programme: string;
  cgpa_value: string;
  cgpa_scale: string;
  subjects: AcademicSubject[];
  certificates: string[];
}

export interface StudentProfile {
  passport: ProfileValues;
  personal: ProfileValues;
  academic: { entries: AcademicEntry[] };
  family: ProfileValues;
  language: ProfileValues;
  health: ProfileValues;
  emergency: ProfileValues;
  financial: ProfileValues;
}

export type ValueSection = Exclude<keyof StudentProfile, 'academic'>;

export interface StudentAccount {
  firstname: string;
  lastname: string;
  email: string;
  /** `required`, `pending` or `verified` */
  kyc_status: string;
  profile_locked: boolean;
}

export type CreditKind = 'topup' | 'application' | 'adjustment';

export interface CreditEntry {
  id: string;
  /** ISO date-time */
  date: string;
  kind: CreditKind;
  description: string;
  /** Application number or top-up reference */
  reference: string;
  credits: number;
  /** Balance after this entry */
  balance: number;
}

export interface Address {
  firstname: string;
  lastname: string;
  street: string;
  city: string;
  postcode: string;
  region: string;
  country: string;
  telephone: string;
}

export interface Addresses {
  billing: Address;
  shipping: Address;
  additional: (Address & { id: string })[];
}

export interface StudentData {
  account: StudentAccount;
  active_applications: number;
  unread_messages: number;
  credits_history: CreditEntry[];
  addresses: Addresses;
  newsletter: { subscribed: boolean };
  profile: StudentProfile;
}
