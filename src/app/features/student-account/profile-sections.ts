import { IconName } from '../admission-office/components/icon.component';
import { AcademicEntry, ProfileValues, StudentProfile } from './models/student.model';

export type FieldType = 'text' | 'email' | 'date' | 'select' | 'textarea' | 'phone' | 'file';

export interface FieldDef {
  /** Magento attribute code */
  code: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  /** Accepted file extensions, e.g. `.pdf,.jpg` */
  accept?: string;
  /** Takes the whole row */
  wide?: boolean;
  hint?: string;
  /** The field only applies (and is only required) when this returns true. */
  showIf?: (values: ProfileValues) => boolean;
}

export type SectionId = 'passport' | 'personal' | 'academic' | 'family' | 'language' | 'health' | 'emergency' | 'financial';

export interface SectionDef {
  id: SectionId;
  label: string;
  title: string;
  icon: IconName;
  fields: FieldDef[];
}

export const COUNTRIES = [
  'Bangladesh', 'China', 'Egypt', 'India', 'Indonesia', 'Iran', 'Iraq', 'Jordan', 'Kenya', 'Malaysia', 'Nepal',
  'Nigeria', 'Pakistan', 'Saudi Arabia', 'Sri Lanka', 'Sudan', 'Thailand', 'Vietnam', 'Yemen',
] as const;

export const PHONE_CODES = ['+60', '+62', '+86', '+91', '+92', '+94', '+20', '+234', '+249', '+880', '+966', '+967'] as const;

const INCOME = ['Below RM 2,500', 'RM 2,500 - RM 5,000', 'RM 5,000 - RM 10,000', 'Above RM 10,000'] as const;
const RELATIONSHIPS = ['Father', 'Mother', 'Brother', 'Sister', 'Spouse', 'Relative', 'Friend', 'Other'] as const;
const LEVELS = ['Excellent', 'Good', 'Fair', 'None'] as const;
const TESTS = ['None', 'IELTS', 'TOEFL', 'MUET', 'ELS / CIEP', 'Cambridge English Qualifications and Tests'] as const;
const CERT = '.pdf,.jpg,.jpeg,.png';

export const EDUCATION_LEVELS = [
  'Secondary school (SPM / O-Level)',
  'Advanced Level (Pre-university)',
  'Foundation',
  'Diploma',
  "Bachelor's Degree",
  "Master's Degree",
  'Doctorate',
] as const;

const hasTest = (v: ProfileValues) => !!v['lp_test_taken'] && v['lp_test_taken'] !== 'None';
const notSelfFunded = (v: ProfileValues) => !!v['sponsor_source'] && v['sponsor_source'] !== 'Self funded';

export const HEALTH_CONDITIONS = [
  ['hd_tuberculosis', 'Tuberculosis'],
  ['hd_leprosy', 'Leprosy'],
  ['hd_hepatitis_b', 'Hepatitis B'],
  ['hd_hepatitis_c', 'Hepatitis C'],
  ['hd_hiv', 'HIV'],
  ['hd_drug_opiates', 'Drug - Opiates'],
  ['hd_drug_cannabinoids', 'Drug - Cannabinoids'],
  ['hd_drug_amphetamine', 'Drug - Amphetamine'],
  ['hd_drug_methamphetamine', 'Drug - Methamphetamine'],
  ['hd_std', 'Sexually transmitted disease'],
  ['hd_congenital_disorder', 'Congenital disorder'],
  ['hd_cancer', 'Cancer'],
  ['hd_epilepsy', 'Epilepsy'],
  ['hd_psychiatric_illness', 'Psychiatric illness'],
  ['hd_other_illness', 'Other illness'],
] as const;

export const SECTIONS: SectionDef[] = [
  {
    id: 'passport',
    label: 'Passport',
    title: 'Passport information',
    icon: 'idcard',
    fields: [
      { code: 'td_name3', label: 'Surname', type: 'text', required: true, hint: 'As printed in the passport.' },
      { code: 'td_name1', label: 'Given name', type: 'text', required: true },
      { code: 'td_name2', label: 'Middle / other names', type: 'text', required: true },
      { code: 'td_type', label: 'Travel document type', type: 'select', required: true, options: ['International Passport', 'Other travel document'] },
      { code: 'td_no', label: 'Travel document number', type: 'text', required: true },
      { code: 'td_issued_country', label: 'Country of issue', type: 'select', required: true, options: COUNTRIES },
      { code: 'td_issued_on', label: 'Issue date', type: 'date', required: true },
      { code: 'td_expired_on', label: 'Expiry date', type: 'date', required: true },
      { code: 'doc_td_pages', label: 'Passport pages', type: 'file', required: true, accept: '.pdf', wide: true },
    ],
  },
  {
    id: 'personal',
    label: 'Personal',
    title: 'Personal information',
    icon: 'userCheck',
    fields: [
      { code: 'dob', label: 'Date of birth', type: 'date', required: true },
      { code: 'gender', label: 'Gender', type: 'select', required: true, options: ['Male', 'Female'] },
      { code: 'cob', label: 'Country of birth', type: 'select', required: true, options: COUNTRIES },
      { code: 'coo', label: 'Country of origin', type: 'select', required: true, options: COUNTRIES },
      { code: 'cor', label: 'Country of residence', type: 'select', required: true, options: COUNTRIES },
      { code: 'nationality', label: 'Nationality', type: 'select', required: true, options: COUNTRIES },
      { code: 'marital_status', label: 'Marital status', type: 'select', required: true, options: ['Single', 'Married', 'Divorced', 'Widowed'] },
      { code: 'mobile', label: 'Mobile number', type: 'phone', required: true },
      { code: 'photo', label: 'Photo', type: 'file', required: true, accept: '.jpg,.jpeg,.png' },
      { code: 'doc_school_letter', label: 'School testimonial / letter of reference', type: 'file', accept: '.pdf' },
    ],
  },
  { id: 'academic', label: 'Academic', title: 'Academic information', icon: 'graduation', fields: [] },
  {
    id: 'family',
    label: 'Family',
    title: 'Family / guardian details',
    icon: 'customers',
    fields: [
      { code: 'guardian_name', label: 'Full name of legal guardian', type: 'text', required: true },
      { code: 'guardian_relationship', label: 'Relationship to student', type: 'select', required: true, options: RELATIONSHIPS },
      { code: 'guardian_nationality', label: 'Guardian nationality', type: 'select', required: true, options: COUNTRIES },
      { code: 'guardian_td_no', label: 'Guardian passport / ID number', type: 'text', required: true },
      { code: 'guardian_address', label: 'Guardian address', type: 'textarea', required: true, wide: true },
      { code: 'guardian_phone', label: 'Guardian telephone', type: 'phone', required: true },
      { code: 'guardian_occupation', label: 'Guardian occupation', type: 'text', required: true },
      { code: 'guardian_income', label: 'Guardian household monthly income', type: 'select', required: true, options: INCOME },
    ],
  },
  {
    id: 'language',
    label: 'Language',
    title: 'Language proficiency',
    icon: 'language',
    fields: [
      { code: 'lp_eng_speak', label: 'English - speaking', type: 'select', required: true, options: LEVELS },
      { code: 'lp_eng_write', label: 'English - writing', type: 'select', required: true, options: LEVELS },
      { code: 'lp_eng_read', label: 'English - reading', type: 'select', required: true, options: LEVELS },
      { code: 'lp_eng_listen', label: 'English - listening', type: 'select', required: true, options: LEVELS },
      { code: 'lp_test_taken', label: 'English test taken', type: 'select', required: true, options: TESTS, wide: true },
      { code: 'lp_no_test', label: 'Why no English test?', type: 'textarea', required: true, wide: true, showIf: (v) => v['lp_test_taken'] === 'None' },
      { code: 'lp_exam_year', label: 'Year of examination', type: 'text', required: true, showIf: hasTest },
      { code: 'lp_reg_no', label: 'Registration number', type: 'text', required: true, showIf: hasTest },
      { code: 'lp_overall_score', label: 'Overall / aggregated score', type: 'text', required: true, showIf: hasTest },
      { code: 'lp_muet_session', label: 'MUET session', type: 'text', required: true, showIf: (v) => v['lp_test_taken'] === 'MUET' },
      { code: 'lp_band', label: 'MUET band', type: 'text', required: true, showIf: (v) => v['lp_test_taken'] === 'MUET' },
      { code: 'lp_cert_file', label: 'English test certificate', type: 'file', required: true, accept: CERT, wide: true, showIf: hasTest },
    ],
  },
  { id: 'health', label: 'Health', title: 'Health declaration', icon: 'shield', fields: [] },
  {
    id: 'emergency',
    label: 'Emergency',
    title: 'Emergency contact information',
    icon: 'phone',
    fields: [
      { code: 'emergency_name', label: 'Full name', type: 'text', required: true },
      { code: 'emergency_relationship', label: 'Relationship', type: 'select', required: true, options: RELATIONSHIPS },
      { code: 'emergency_nationality', label: 'Nationality', type: 'select', required: true, options: COUNTRIES },
      { code: 'emergency_td_no', label: 'Passport / ID number', type: 'text', required: true },
      { code: 'emergency_address', label: 'Address', type: 'textarea', required: true, wide: true },
      { code: 'emergency_phone', label: 'Telephone number', type: 'phone', required: true },
      { code: 'emergency_email', label: 'Email address', type: 'email' },
    ],
  },
  {
    id: 'financial',
    label: 'Financial',
    title: 'Financial proof',
    icon: 'cash',
    fields: [
      { code: 'sponsor_source', label: 'Source of fund / name of sponsor', type: 'select', required: true, options: ['Self funded', 'Parents', 'Relative', 'Scholarship', 'Other sponsor'] },
      { code: 'sponsor_income', label: 'Sponsor monthly income', type: 'select', required: true, options: INCOME },
      { code: 'sponsor_name', label: 'Sponsor name', type: 'text', required: true, showIf: notSelfFunded },
      { code: 'sponsor_relationship', label: 'Relationship to student', type: 'select', required: true, options: RELATIONSHIPS, showIf: notSelfFunded },
      { code: 'sponsor_nationality', label: 'Sponsor nationality', type: 'select', required: true, options: COUNTRIES, showIf: notSelfFunded },
      { code: 'sponsor_td_no', label: 'Sponsor passport / ID number', type: 'text', required: true, showIf: notSelfFunded },
      { code: 'sponsor_occupation', label: 'Sponsor occupation', type: 'text', required: true, showIf: notSelfFunded },
      { code: 'sponsor_phone', label: 'Sponsor telephone', type: 'phone', required: true, showIf: notSelfFunded },
      { code: 'sponsor_address', label: 'Sponsor address', type: 'textarea', required: true, wide: true, showIf: notSelfFunded },
      { code: 'doc_bank_statement', label: 'Financial statement / bank statement of sponsor', type: 'file', accept: CERT, wide: true },
    ],
  },
];

export const SECTION_IDS = SECTIONS.map((s) => s.id);

export function sectionDef(id: string): SectionDef | undefined {
  return SECTIONS.find((s) => s.id === id);
}

/** Fields that apply to the current answers. */
export function visibleFields(def: SectionDef, values: ProfileValues): FieldDef[] {
  return def.fields.filter((field) => !field.showIf || field.showIf(values));
}

export function missingFields(def: SectionDef, values: ProfileValues): FieldDef[] {
  return visibleFields(def, values).filter((field) => field.required && !values[field.code]?.trim());
}

export function entryComplete(entry: AcademicEntry): boolean {
  const required = [entry.education_level, entry.country_id, entry.institute_name, entry.institute_address, entry.start_year, entry.end_year, entry.programme];
  return required.every((value) => !!value?.trim()) && entry.subjects.length > 0 && entry.subjects.every((s) => s.subject.trim() && s.grade.trim());
}

export function healthComplete(values: ProfileValues): boolean {
  return (
    values['hd_attestation_confirm'] === 'yes' &&
    HEALTH_CONDITIONS.every(([code]) => values[code] === 'yes' || values[code] === 'no') &&
    HEALTH_CONDITIONS.every(([code]) => values[code] !== 'yes' || !!values[`${code}_note`]?.trim())
  );
}

/** Whether every required field of a section is filled in. Optional fields do not count. */
export function sectionComplete(id: SectionId, profile: StudentProfile): boolean {
  if (id === 'academic') {
    return profile.academic.entries.length > 0 && profile.academic.entries.every(entryComplete);
  }
  if (id === 'health') {
    return healthComplete(profile.health);
  }
  const def = sectionDef(id)!;
  return missingFields(def, profile[id]).length === 0;
}
