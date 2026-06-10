import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders children as label text', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });

  it.each<[string, RegExp]>([
    ['primary', /bg-blue-600/],
    ['secondary', /bg-white/],
    ['danger', /bg-red-600/],
    ['ghost', /bg-transparent/],
  ])('applies %s variant classes', (variant, pattern) => {
    render(
      <Button variant={variant as 'primary' | 'secondary' | 'danger' | 'ghost'}>
        Click
      </Button>,
    );
    expect(screen.getByRole('button').className).toMatch(pattern);
  });

  it('calls onClick handler when clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click me</Button>);

    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );

    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('sets aria-disabled and aria-busy when loading', () => {
    render(<Button loading>Submitting</Button>);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('shows a spinner and sr-only text when loading', () => {
    render(<Button loading>Saving</Button>);
    expect(screen.getByText('Loading')).toHaveClass('sr-only');

    // SVG spinner should be present
    const svg = screen.getByRole('button').querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not fire onClick when loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Loading
      </Button>,
    );

    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders iconLeft and iconRight', () => {
    render(
      <Button
        iconLeft={<span data-testid="icon-left">L</span>}
        iconRight={<span data-testid="icon-right">R</span>}
      >
        Label
      </Button>,
    );

    expect(screen.getByTestId('icon-left')).toBeInTheDocument();
    expect(screen.getByTestId('icon-right')).toBeInTheDocument();
  });

  it('defaults to type="button"', () => {
    render(<Button>Default</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('applies fullWidth class', () => {
    render(<Button fullWidth>Wide</Button>);
    expect(screen.getByRole('button').className).toMatch(/w-full/);
  });
});
