export interface Intake {
  id: string;
  name: string;
  note: string;
  /** ISO date, e.g. 2026-10-01 */
  opens: string;
  closes: string;
}

export type IntakeStatus = 'open' | 'upcoming' | 'closed';

export interface CourseInstitution {
  id: string;
  name: string;
  logo: string;
  state: string;
}

export interface Course {
  id: number;
  /** Pattern: c-{iheId}-{courseId} */
  sku: string;
  slug: string;
  name: string;
  ihe_id: string;
  qualification: string;
  /** NEC-2020 broad field code, matches `fos-tiles.json`. */
  nec_field: string;
  nec_detail: string;
  /** Months */
  duration: number;
  description: string;
  entry_requirements: string;
  english_requirement: string;
  scholarship: string;
  scholarship_url: string;
  intakes: Intake[];
}

export interface CourseCatalog {
  hero: { title: string };
  institutions: CourseInstitution[];
  courses: Course[];
}

export function intakeStatus(intake: Intake, today = new Date()): IntakeStatus {
  const day = today.toISOString().slice(0, 10);
  if (day < intake.opens) {
    return 'upcoming';
  }
  return day > intake.closes ? 'closed' : 'open';
}

export function hasOpenIntake(course: Course): boolean {
  return course.intakes.some((intake) => intakeStatus(intake) === 'open');
}
