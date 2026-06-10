import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable, type ColumnDef } from './DataTable';

interface Patient {
  id: string;
  name: string;
  age: number;
  mrn: string;
}

const patients: Patient[] = [
  { id: '1', name: 'Alice Smith', age: 34, mrn: 'MRN-001' },
  { id: '2', name: 'Bob Johnson', age: 56, mrn: 'MRN-002' },
  { id: '3', name: 'Carol Davis', age: 42, mrn: 'MRN-003' },
  { id: '4', name: 'Dave Lee', age: 28, mrn: 'MRN-004' },
  { id: '5', name: 'Eve Martin', age: 61, mrn: 'MRN-005' },
];

const columns: ColumnDef<Patient>[] = [
  { id: 'name', header: 'Name', accessor: (r) => r.name, sortable: true },
  {
    id: 'age',
    header: 'Age',
    accessor: (r) => r.age,
    sortable: true,
    compare: (a, b) => a.age - b.age,
  },
  { id: 'mrn', header: 'MRN', accessor: (r) => r.mrn },
];

describe('DataTable', () => {
  it('renders all column headers and row data', () => {
    render(
      <DataTable columns={columns} data={patients} rowKey={(r) => r.id} />,
    );

    // Headers
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Age')).toBeInTheDocument();
    expect(screen.getByText('MRN')).toBeInTheDocument();

    // Rows
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    expect(screen.getByText('MRN-005')).toBeInTheDocument();

    // All rows rendered (no pagination)
    const rows = screen.getAllByRole('row');
    // 1 header row + 5 data rows
    expect(rows).toHaveLength(6);
  });

  it('sorts ascending then descending on header click', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();

    render(
      <DataTable
        columns={columns}
        data={patients}
        rowKey={(r) => r.id}
        onSort={onSort}
      />,
    );

    const nameHeader = screen.getByText('Name');

    // First click => ascending
    await user.click(nameHeader);
    expect(onSort).toHaveBeenCalledWith('name', 'asc');

    // The first body row should now be Alice (alphabetically first)
    const bodyRows = screen.getAllByRole('row').slice(1);
    expect(within(bodyRows[0]).getByText('Alice Smith')).toBeInTheDocument();

    // Second click => descending
    await user.click(nameHeader);
    expect(onSort).toHaveBeenCalledWith('name', 'desc');
  });

  it('paginates data and navigates between pages', async () => {
    const user = userEvent.setup();

    render(
      <DataTable
        columns={columns}
        data={patients}
        rowKey={(r) => r.id}
        pageSize={2}
      />,
    );

    // Page 1: should show 2 rows + header
    let bodyRows = screen.getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(2);

    // Showing text
    expect(screen.getByText(/Showing 1 - 2 of 5/)).toBeInTheDocument();

    // Navigate to page 2
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    bodyRows = screen.getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(2);
    expect(screen.getByText(/Showing 3 - 4 of 5/)).toBeInTheDocument();

    // Navigate to page 3
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    bodyRows = screen.getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(1);
    expect(screen.getByText(/Showing 5 - 5 of 5/)).toBeInTheDocument();

    // Next button should be disabled on last page
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('renders empty state when data is empty', () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        rowKey={(r) => r.id}
        emptyState={<span>No patients found</span>}
      />,
    );

    expect(screen.getByText('No patients found')).toBeInTheDocument();
  });

  it('renders default empty state text', () => {
    render(
      <DataTable columns={columns} data={[]} rowKey={(r) => r.id} />,
    );
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('shows skeleton rows when loading', () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        rowKey={(r) => r.id}
        loading
        skeletonRows={3}
      />,
    );

    // 1 header + 3 skeleton rows
    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(4);
  });

  it('supports row selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <DataTable
        columns={columns}
        data={patients}
        rowKey={(r) => r.id}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );

    const checkboxes = screen.getAllByRole('checkbox');
    // 1 "select all" + 5 row checkboxes
    expect(checkboxes).toHaveLength(6);

    // Select first row
    await user.click(checkboxes[1]);
    expect(onSelectionChange).toHaveBeenCalledWith(new Set(['1']));
  });
});
