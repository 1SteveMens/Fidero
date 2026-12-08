import type { SectionSpec } from '../spec';

const files = (subject: string, label: string) => ({ name: 'evidence_ids', type: 'files' as const, label, upload: { subject_type: subject } });

export const ownership: SectionSpec = {
  href: '/ownership',
  title: 'Registration and land watch',
  screens: 'SCR-BO-48 · SCR-BO-49',
  intro: 'A purchase is complete only when the buyer\'s documents are lodged and the registry acknowledges them (RUL-39). The acknowledgement comes through the registry\'s official channel and releases any held-back share. On a watched plot, a change is shown to the client the same day and the incident is opened within one working day [TO VERIFY]. Nothing is done on the land without the client\'s instruction and a lawyer\'s advice (RUL-40).',
  resources: [
    {
      key: 'registrations', label: 'Registrations', list: '/v1/registrations', listQuery: { status: 'open' }, subject: 'registration',
      columns: [
        { key: 'reference', label: 'Reference', kind: 'ref' },
        { key: 'place', label: 'Plot', kind: 'name' },
        { key: 'client_name', label: 'Client', kind: 'name' },
        { key: 'lodge_by', label: 'Lodge by', kind: 'date' },
        { key: 'registry_reference', label: 'Registry ref', kind: 'mono' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      filters: ['status'],
      title: (r) => `Registration ${r.reference}: ${r.place}`,
      hide: ['row_version', 'steps', 'client', 'asset', 'country'],
      links: { case: '/cases', escrow_id: '/escrow' },
      actions: [
        { label: 'Record the originals', path: '/v1/registrations/{id}/originals', tone: 'primary', when: (r) => r.status === 'documents_held' && r.steps?.[0]?.status !== 'done', fields: [files('registration', 'The lawyer\'s receipt for the signed originals')], only: ['evidence_ids', 'note'], confirm: 'Tenmina\'s lawyer holds the complete signed originals, not the seller or an agent.' },
        { label: 'Record the lodgement', path: '/v1/registrations/{id}/lodgement', tone: 'primary', when: (r) => r.status === 'documents_held' && r.steps?.[0]?.status === 'done', fields: [{ name: 'registry_reference', label: 'Registry\'s lodgement reference', required: true }, files('registration', 'Lodgement receipt')], only: ['registry_reference', 'evidence_ids', 'note'] },
        { label: 'Record the acknowledgement', path: '/v1/registrations/{id}/acknowledgement', tone: 'primary', roles: ['CM', 'RV'], when: (r) => r.status === 'lodged', fields: [files('registration', 'The registry\'s acknowledgement, from its official channel')], only: ['evidence_ids', 'note'], confirm: (r) => (r.held_back_open ? 'This closes the held-back share\'s condition, so the share can be released to the seller.' : 'The client is told the registry has their documents.') },
        { label: 'Record a registry query', path: '/v1/registrations/{id}/query', when: (r) => r.status === 'acknowledged', fields: [{ name: 'text', type: 'textarea', label: 'What the registry asked', required: true }, files('registration', 'The query (optional)')], only: ['text', 'evidence_ids'] },
        { label: 'Record the answer', path: '/v1/registrations/{id}/query-answer', tone: 'primary', when: (r) => r.status === 'query', fields: [{ name: 'note', type: 'textarea', label: 'How it was answered', required: true }, files('registration', 'The registry\'s acceptance')], only: ['note', 'evidence_ids'] },
        { label: 'Record the certificate', path: '/v1/registrations/{id}/certificate', tone: 'primary', when: (r) => r.status === 'acknowledged', fields: [{ name: 'certificate_number', label: 'Certificate number' }, files('registration', 'Copy of the certificate')], only: ['certificate_number', 'evidence_ids', 'note'] },
        { label: 'Record the handover', path: '/v1/registrations/{id}/handover', tone: 'primary', roles: ['CM', 'RV'], when: (r) => r.status === 'registered', fields: [{ name: 'handed_to', label: 'Handed to (the client or their named representative)', required: true }, files('registration', 'Signed receipt or photo of the handover')], only: ['handed_to', 'evidence_ids', 'note'] },
        { label: 'Record a refusal', path: '/v1/registrations/{id}/refusal', tone: 'danger', roles: ['CM', 'RV'], when: (r) => !['registered', 'handed_over', 'refused'].includes(r.status), fields: [{ name: 'reason', type: 'textarea', label: 'Why the registry refused', required: true }, files('registration', 'The refusal (optional)')], only: ['reason', 'evidence_ids'], confirm: 'The client is told today. Call them with the lawyer and open an incident.' },
      ],
      subs: [
        { label: 'Steps', from: 'steps', columns: [{ key: 'title', label: 'Step', kind: 'text' }, { key: 'due_at', label: 'Target', kind: 'date' }, { key: 'completed_at', label: 'Done', kind: 'when' }, { key: 'status', label: 'Status', kind: 'status' }] },
      ],
    },
    {
      key: 'checks', label: 'Watch checks', list: '/v1/watch-checks', listQuery: { status: 'open' }, roles: ['CM', 'RV'],
      columns: [
        { key: 'watch_reference', label: 'Watch', kind: 'ref' },
        { key: 'place', label: 'Plot', kind: 'name' },
        { key: 'kind', label: 'Check', kind: 'text' },
        { key: 'due_on', label: 'Due', kind: 'date' },
        { key: 'case_reference', label: 'Case', kind: 'mono' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      filters: ['status'],
      title: (r) => `${String(r.kind).replace(/^./, (c: string) => c.toUpperCase())} on ${r.place}`,
      hide: ['row_version', 'baseline', 'blockers'],
      links: { case: '/cases', watch: 'watches' },
      actions: [
        { label: 'Record the finding', path: '/v1/watch-checks/{id}/finding', tone: 'primary', roles: ['RV'], when: (r) => r.status === 'open' && !(r.blockers ?? []).length, fields: [{ name: 'outcome', type: 'select', label: 'Compared with the last check and the starting point', options: [{ value: 'no_change', label: 'No change found' }, { value: 'change_found', label: 'Change found' }], required: true }, { name: 'finding', type: 'textarea', label: 'What changed (needed for a change)' }], confirm: 'A change is shown to the client today and an incident is due within one working day.' },
      ],
      subs: [
        { label: 'Still to do', from: 'blockers', columns: [{ key: 'message', label: 'Step', kind: 'text' }], when: (r) => (r.blockers ?? []).length > 0, note: 'The search or visit is done in its case. Open the case to work on it.' },
      ],
    },
    {
      key: 'alerts', label: 'Alerts', list: '/v1/watch-alerts', listQuery: { status: 'live' }, subject: 'watch_alert', roles: ['CM', 'RV'],
      columns: [
        { key: 'watch_reference', label: 'Watch', kind: 'ref' },
        { key: 'place', label: 'Plot', kind: 'name' },
        { key: 'summary', label: 'What was found', kind: 'text' },
        { key: 'incident_due_at', label: 'Incident due', kind: 'when' },
        { key: 'client_choice_text', label: 'Client chose', kind: 'text' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      filters: ['status'],
      title: (r) => `Change on ${r.place}`,
      hide: ['row_version', 'options'],
      links: { watch: 'watches' },
      actions: [
        { label: 'Open the incident', path: '/v1/watch-alerts/{id}/incident', tone: 'primary', roles: ['CM'], when: (r) => r.status === 'open', fields: [{ name: 'note', type: 'textarea', label: 'What you found and what you told the client', required: true }] },
        { label: 'Act on the client\'s instruction', path: '/v1/watch-alerts/{id}/proceed', tone: 'primary', roles: ['CM'], when: (r) => r.status === 'incident_opened' && !!r.client_choice, fields: [{ name: 'lawyer_advice_evidence_id', type: 'file', label: 'Lawyer\'s advice (needed for a letter, caveat, police report or court)', upload: { subject_type: 'watch_alert' } }, { name: 'note', type: 'textarea', label: 'Note' }], confirm: (r) => `The client chose: ${r.client_choice_text}. Nothing is done against anyone on the land without a lawyer's advice.` },
        { label: 'Close', path: '/v1/watch-alerts/{id}/close', tone: 'ghost', roles: ['CM', 'RV'], when: (r) => r.status !== 'closed', fields: [{ name: 'note', type: 'textarea', label: 'How it was resolved', required: true }] },
      ],
    },
    {
      key: 'watches', label: 'Watched plots', list: '/v1/land-watches', roles: ['CM', 'RV'],
      columns: [
        { key: 'reference', label: 'Reference', kind: 'ref' },
        { key: 'place', label: 'Plot', kind: 'name' },
        { key: 'client_name', label: 'Client', kind: 'name' },
        { key: 'next_search_on', label: 'Next search', kind: 'date' },
        { key: 'next_visit_on', label: 'Next visit', kind: 'date' },
        { key: 'paid_until', label: 'Paid until', kind: 'date' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      filters: ['status'],
      title: (r) => `Watch ${r.reference}: ${r.place}`,
      hide: ['row_version', 'timeline', 'alerts', 'baseline', 'client', 'asset', 'country'],
      actions: [
        { label: 'Book a search now', path: '/v1/land-watches/{id}/checks', roles: ['CM'], when: (r) => r.status === 'active', fixed: { kind: 'search' } },
        { label: 'Book a visit now', path: '/v1/land-watches/{id}/checks', roles: ['CM'], when: (r) => r.status === 'active', fixed: { kind: 'visit' }, confirm: 'The visit goes through the risk screen and Tenmina Field like every site visit (RUL-17).' },
        { label: 'End the watch', path: '/v1/land-watches/{id}/end', tone: 'ghost', roles: ['CM'], when: (r) => r.status !== 'ended', confirm: 'The client is told the plot is no longer watched, with the date of its last search and visit.' },
      ],
      subs: [
        { label: 'Timeline', from: 'timeline', columns: [{ key: 'date', label: 'Date', kind: 'date' }, { key: 'kind', label: 'Check', kind: 'text' }, { key: 'status_text', label: 'Result', kind: 'text' }, { key: 'finding', label: 'Finding', kind: 'text' }], link: (r) => (r.case_id ? `/cases/${r.case_id}` : undefined) },
        { label: 'Alerts', from: 'alerts', link: 'alerts', columns: [{ key: 'summary', label: 'What was found', kind: 'text' }, { key: 'status', label: 'Status', kind: 'status' }] },
      ],
    },
  ],
};
