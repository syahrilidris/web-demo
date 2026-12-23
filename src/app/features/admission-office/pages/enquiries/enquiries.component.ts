import { DatePipe } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { EnquiryThread } from '../../models/admission.model';
import { AdmissionStore } from '../../services/admission.store';
import { RevealDirective } from '../../motion/motion.directives';
import { IconComponent } from '../../components/icon.component';
import { DataStateComponent, PageHeaderComponent, SearchFieldComponent } from '../../components/page-parts';

@Component({
  selector: 'app-enquiries',
  imports: [DatePipe, RevealDirective, IconComponent, PageHeaderComponent, SearchFieldComponent, DataStateComponent],
  templateUrl: './enquiries.component.html',
})
export class EnquiriesComponent {
  readonly store = inject(AdmissionStore);

  readonly query = signal('');
  /** `null` until a thread is picked: desktop then shows the first one, phones show the list. */
  readonly pickedId = signal<number | null>(null);
  readonly draft = signal('');

  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.store
      .threads()
      .filter((t) => !query || `${t.course} ${t.institution} ${t.student}`.toLowerCase().includes(query))
      .sort((a, b) => lastSent(b).localeCompare(lastSent(a)));
  });

  readonly current = computed<EnquiryThread | undefined>(() => {
    const id = this.pickedId();
    return id === null ? this.filtered()[0] : this.store.threads().find((t) => t.id === id);
  });

  /** Messages grouped under one date label per day. */
  readonly days = computed(() => {
    const groups: { day: string; messages: EnquiryThread['messages'] }[] = [];
    for (const message of this.current()?.messages ?? []) {
      const day = new Date(message.sent_at).toDateString();
      const last = groups[groups.length - 1];
      if (last?.day === day) {
        last.messages.push(message);
      } else {
        groups.push({ day, messages: [message] });
      }
    }
    return groups;
  });

  constructor() {
    this.store.load();
    // Keep the newest message in view.
    effect(() => {
      this.days();
      const log = this.log()?.nativeElement;
      if (log) {
        setTimeout(() => (log.scrollTop = log.scrollHeight));
      }
    });
  }

  initials(name: string): string {
    return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  }

  last(thread: EnquiryThread): string {
    return thread.messages[thread.messages.length - 1]?.text ?? '-';
  }

  lastAt(thread: EnquiryThread): string {
    return lastSent(thread);
  }

  open(thread: EnquiryThread): void {
    this.pickedId.set(thread.id);
    this.draft.set('');
    this.store.markRead(thread.id);
  }

  onDraft(event: Event): void {
    this.draft.set((event.target as HTMLTextAreaElement).value);
  }

  send(threadId: number): void {
    const text = this.draft().trim();
    if (!text) {
      return;
    }
    this.store.markRead(threadId);
    this.pickedId.set(threadId);
    this.store.reply(threadId, text);
    this.draft.set('');
  }
}

function lastSent(thread: EnquiryThread): string {
  return thread.messages[thread.messages.length - 1]?.sent_at ?? '';
}
