/** Mock shapes for the institute Admission Office. Keys follow Magento attribute codes. */

export type StatusTone = 'neutral' | 'progress' | 'success' | 'warning' | 'danger';

export interface StatusMeta {
  label: string;
  tone: StatusTone;
}

/**
 * `c_ihe_ready`, `c_pending_offer_acceptance`, `c_offer_accepted` and `c_ihe_offer_issued`
 * come from the requirements doc; the rest are mock codes until the real allowlist exists.
 */
export const APPLICATION_STATUSES: Record<string, StatusMeta> = {
  c_ihe_ready: { label: 'Ready for review', tone: 'progress' },
  c_ihe_supported: { label: 'Supported', tone: 'progress' },
  c_ihe_supported_conditional: { label: 'Supported (Conditional)', tone: 'warning' },
  c_additional_info: { label: 'Additional info required', tone: 'warning' },
  c_ihe_offer_issued: { label: 'Offer letter issued', tone: 'success' },
  c_pending_offer_acceptance: { label: 'Approved. Pending offer acceptance', tone: 'success' },
  c_offer_accepted: { label: 'Offer accepted', tone: 'success' },
  c_ihe_rejected: { label: 'Rejected', tone: 'danger' },
  c_complete_superseded: { label: 'Complete (Superseded)', tone: 'neutral' },
};

/** Statuses an institute may move an application to. */
export const NEXT_STATUSES = [
  'c_ihe_supported',
  'c_ihe_supported_conditional',
  'c_additional_info',
  'c_ihe_offer_issued',
  'c_ihe_rejected',
];

export interface Fees {
  excl_tax: number;
  processing_fee: number;
  service_tax: number;
  convenience_fee: number;
}

export interface ApplicationIssue {
  subject: string;
  message: string;
  state: 'NEW' | 'WAITING' | 'CLOSED';
  created_at: string;
}

export interface StatusEvent {
  date: string;
  status: string;
  user: string;
  comment: string;
}

export interface AdmissionApplication {
  increment_id: string;
  created_at: string;
  status: string;
  application_option: number;
  course: string;
  institution: string;
  intake: string;
  firstname: string;
  lastname: string;
  td_no: string;
  nationality: string;
  email: string;
  telephone: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
  payment_method: string;
  fees: Fees;
  documents: { code: string; label: string; file: string }[];
  issues: ApplicationIssue[];
  history: StatusEvent[];
}

export interface IntakeBatch {
  id: number;
  batch: string;
  courses: string[];
  description: string;
  month: string;
  open_date: string;
  close_date: string;
  offer_letter_quota: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  /** Applications linked to the batch; such batches cannot be deleted. */
  linked_applications: number;
}

export interface IntakeFile {
  courses: string[];
  batches: IntakeBatch[];
}

export interface DownloadRequest {
  id: number;
  name: string;
  requested_at: string;
  state: 'processing' | 'ready' | 'expired';
  format: 'CSV' | 'ZIP';
  application_ids: string[];
}

export interface EnquiryMessage {
  from: 'student' | 'institute';
  text: string;
  sent_at: string;
}

export interface EnquiryThread {
  id: number;
  student: string;
  course: string;
  institution: string;
  unread: number;
  messages: EnquiryMessage[];
}

export function totalPayable(fees: Fees): number {
  return fees.excl_tax + fees.processing_fee + fees.service_tax + fees.convenience_fee;
}

export function fullName(application: AdmissionApplication): string {
  return `${application.firstname} ${application.lastname}`;
}
