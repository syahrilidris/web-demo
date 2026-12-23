import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import {
  APPLICATION_STATUSES,
  AdmissionApplication,
  ApplicationIssue,
  DownloadRequest,
  EnquiryThread,
  IntakeBatch,
  IntakeFile,
} from '../models/admission.model';

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';

const BASE = 'content/institute';
const JOB_MILLISECONDS = 6000;

/** In-memory mock data for the Admission Office. Edits last until the page is reloaded. */
@Injectable({ providedIn: 'root' })
export class AdmissionStore {
  private readonly http = inject(HttpClient);

  readonly state = signal<LoadState>('idle');
  readonly applications = signal<AdmissionApplication[]>([]);
  readonly batches = signal<IntakeBatch[]>([]);
  readonly courses = signal<string[]>([]);
  readonly downloads = signal<DownloadRequest[]>([]);
  readonly threads = signal<EnquiryThread[]>([]);

  load(): void {
    if (this.state() === 'loading' || this.state() === 'ready') {
      return;
    }
    this.state.set('loading');
    forkJoin({
      applications: this.http.get<AdmissionApplication[]>(`${BASE}/applications.json`),
      intakes: this.http.get<IntakeFile>(`${BASE}/intakes.json`),
      downloads: this.http.get<DownloadRequest[]>(`${BASE}/downloads.json`),
      threads: this.http.get<EnquiryThread[]>(`${BASE}/enquiries.json`),
    }).subscribe({
      next: (data) => {
        this.applications.set(data.applications);
        this.batches.set(data.intakes.batches);
        this.courses.set(data.intakes.courses);
        this.downloads.set(data.downloads);
        this.threads.set(data.threads);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  updateStatus(id: string, status: string, comment: string): void {
    this.patchApplication(id, (app) => ({
      ...app,
      status,
      history: [
        { date: new Date().toISOString(), status, user: 'Institute officer', comment: comment || APPLICATION_STATUSES[status]?.label || status },
        ...app.history,
      ],
    }));
  }

  addIssue(id: string, issue: ApplicationIssue): void {
    this.patchApplication(id, (app) => ({ ...app, issues: [issue, ...app.issues] }));
  }

  saveBatch(batch: IntakeBatch): void {
    const now = new Date().toISOString();
    this.batches.update((list) =>
      batch.id
        ? list.map((item) => (item.id === batch.id ? { ...batch, updated_at: now } : item))
        : [{ ...batch, id: Date.now(), created_at: now, updated_at: now }, ...list],
    );
  }

  deleteBatch(id: number): void {
    this.batches.update((list) => list.filter((item) => item.id !== id || item.linked_applications > 0));
  }

  requestDownload(applications: AdmissionApplication[], format: 'CSV' | 'ZIP'): void {
    const [first] = applications;
    if (!first) {
      return;
    }
    const id = Date.now();
    const more = applications.length > 1 ? `-and_${applications.length - 1}_more` : '';
    this.downloads.update((list) => [
      {
        id,
        name: `${first.course}-${first.increment_id}${more}`.replace(/[^\w-]+/g, '_'),
        requested_at: new Date().toISOString(),
        state: 'processing',
        format,
        application_ids: applications.map((app) => app.increment_id),
      },
      ...list,
    ]);
    setTimeout(
      () => this.downloads.update((list) => list.map((item) => (item.id === id ? { ...item, state: 'ready' } : item))),
      JOB_MILLISECONDS,
    );
  }

  markRead(threadId: number): void {
    this.threads.update((list) => list.map((t) => (t.id === threadId && t.unread ? { ...t, unread: 0 } : t)));
  }

  reply(threadId: number, text: string): void {
    this.threads.update((list) =>
      list.map((t) =>
        t.id === threadId
          ? { ...t, messages: [...t.messages, { from: 'institute', text, sent_at: new Date().toISOString() }] }
          : t,
      ),
    );
  }

  private patchApplication(id: string, change: (app: AdmissionApplication) => AdmissionApplication): void {
    this.applications.update((list) => list.map((app) => (app.increment_id === id ? change(app) : app)));
  }
}
