# MedVault UI Kit

Shared React component library and design system for MedVault applications. Built with TypeScript, Tailwind CSS, and accessibility as a first-class concern.

## Installation

```bash
npm install @medvault/ui-kit
# or
yarn add @medvault/ui-kit
```

**Peer dependencies:** React 18+

## Component Catalog

### Button

Primary interactive element with semantic variants, sizes, loading state, and icon slots.

```tsx
import { Button } from '@medvault/ui-kit';

<Button variant="primary" size="md" loading={isSaving}>
  Save patient record
</Button>

<Button variant="danger" iconLeft={<TrashIcon />}>
  Delete
</Button>

<Button variant="ghost" size="sm">
  Cancel
</Button>
```

**Variants:** `primary` | `secondary` | `danger` | `ghost`
**Sizes:** `sm` | `md` | `lg`

### Badge

Status badge for clinical results with color-coded variants and optional dot indicator.

```tsx
import { Badge } from '@medvault/ui-kit';

<Badge variant="critical" dot>Critical</Badge>
<Badge variant="normal">Within range</Badge>
<Badge variant="pending" pill>Awaiting results</Badge>
```

**Variants:** `normal` | `abnormal` | `critical` | `pending` | `default`

### Card

Composable card with header, body, and footer slots.

```tsx
import { Card, CardHeader, CardBody, CardFooter } from '@medvault/ui-kit';

<Card hoverable>
  <CardHeader title="Patient Summary" subtitle="Last updated 2h ago" />
  <CardBody>
    <p>Blood pressure: 120/80 mmHg</p>
  </CardBody>
  <CardFooter>
    <Button size="sm">View details</Button>
  </CardFooter>
</Card>
```

### DataTable

Generic, typed data table with sorting, pagination, row selection, and loading/empty states.

```tsx
import { DataTable, type ColumnDef } from '@medvault/ui-kit';

interface Patient {
  id: string;
  name: string;
  mrn: string;
  status: string;
}

const columns: ColumnDef<Patient>[] = [
  { id: 'name', header: 'Name', accessor: (r) => r.name, sortable: true },
  { id: 'mrn', header: 'MRN', accessor: (r) => r.mrn },
  { id: 'status', header: 'Status', accessor: (r) => r.status },
];

<DataTable columns={columns} data={patients} rowKey={(r) => r.id} pageSize={10} />
```

### Alert

System feedback and clinical notification banners with auto-selected icons.

```tsx
import { Alert } from '@medvault/ui-kit';

<Alert type="error" title="Critical lab result" clinical>
  Potassium level 6.8 mEq/L exceeds the critical threshold.
</Alert>

<Alert type="info" dismissible>
  A new clinical guideline has been published.
</Alert>
```

### Modal

Accessible dialog with focus trap, built on @headlessui/react.

```tsx
import { Modal, Button } from '@medvault/ui-kit';

<Modal
  open={isOpen}
  onClose={close}
  title="Confirm prescription"
  size="md"
  actions={
    <>
      <Button variant="ghost" onClick={close}>Cancel</Button>
      <Button onClick={confirm}>Confirm</Button>
    </>
  }
>
  <p>Review the prescription details before confirming.</p>
</Modal>
```

### Form Components

#### TextInput

```tsx
import { TextInput } from '@medvault/ui-kit';

<TextInput label="Patient MRN" placeholder="MRN-000" required error={errors.mrn} />
```

#### Select

```tsx
import { Select } from '@medvault/ui-kit';

<Select
  label="Diagnosis"
  options={[
    { value: 'J06.9', label: 'J06.9 - Acute upper respiratory infection' },
    { value: 'I10', label: 'I10 - Essential hypertension' },
  ]}
  searchable
  value={code}
  onChange={setCode}
/>
```

#### DatePicker

```tsx
import { DatePicker } from '@medvault/ui-kit';

<DatePicker label="Date of birth" value={dob} onChange={setDob} max="2024-12-31" />
```

### StatusIndicator

Colored dot + label for entity presence and connectivity status.

```tsx
import { StatusIndicator } from '@medvault/ui-kit';

<StatusIndicator status="online" pulse />
<StatusIndicator status="disconnected" label="Server unreachable" />
```

### Avatar

User avatar with image fallback to initials, presence dot, and clinical role badge.

```tsx
import { Avatar } from '@medvault/ui-kit';

<Avatar name="Dr. Sarah Chen" src="/photos/chen.jpg" role="MD" status="online" />
<Avatar name="James Wilson" size="lg" />
```

## Design Tokens

Import semantic color and typography tokens for use in custom components or Tailwind config extensions.

```tsx
import { colors, clinical, typography } from '@medvault/ui-kit';
// Or import from the dedicated subpath:
import { colors, typography } from '@medvault/ui-kit/tokens';

// Colors
colors.primary[600] // '#2563eb'
colors.danger[500]  // '#ef4444'
clinical.critical   // '#dc2626'
clinical.vitals     // '#0d9488'

// Typography
typography.fontSize.base  // '0.875rem'
typography.textStyles.h1  // { fontSize, fontWeight, lineHeight }
```

### Color Scales

| Scale     | Purpose                          |
|-----------|----------------------------------|
| `primary` | Brand blue, interactive elements |
| `success` | Positive outcomes, confirmations |
| `warning` | Caution states, amber accents    |
| `danger`  | Errors, destructive actions      |
| `neutral` | Backgrounds, borders, text       |
| `clinical`| Domain-specific semantic colors  |

### Clinical Colors

| Token        | Hex       | Use case                     |
|--------------|-----------|------------------------------|
| `normal`     | `#16a34a` | Within-range lab results     |
| `abnormal`   | `#d97706` | Out-of-range values          |
| `critical`   | `#dc2626` | Immediate attention required |
| `pending`    | `#6366f1` | Awaiting results             |
| `vitals`     | `#0d9488` | Vital sign displays          |
| `labs`       | `#7c3aed` | Lab result displays          |
| `medications`| `#0284c7` | Medication-related UI        |
| `imaging`    | `#e11d48` | Imaging/radiology UI         |

## Development

```bash
# Install dependencies
npm install

# Build library
npm run build

# Run tests
npm test

# Start Storybook
npm run storybook

# Type check
npm run typecheck
```

## Tech Stack

- **React 18** with TypeScript (strict mode)
- **Tailwind CSS** for styling
- **@headlessui/react** for accessible primitives
- **tsup** for ESM + CJS bundling with declaration files
- **Vitest** + **@testing-library/react** for testing
- **Storybook** for component development

## Contributing

1. Create a feature branch from `main`
2. Write or update tests for your changes
3. Ensure `npm test` and `npm run typecheck` pass
4. Open a pull request with a clear description of the changes

## License

MIT
