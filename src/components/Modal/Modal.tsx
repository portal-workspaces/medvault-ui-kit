import React, { Fragment, type ReactNode } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { cn } from '../../utils/cn';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps {
  /** Whether the dialog is open */
  open: boolean;
  /** Called when the dialog should close (overlay click, Escape key, close button) */
  onClose: () => void;
  /** Dialog title rendered in the header */
  title?: ReactNode;
  /** Optional description rendered below the title */
  description?: ReactNode;
  /** Body content */
  children?: ReactNode;
  /** Footer slot — typically action buttons */
  actions?: ReactNode;
  /** Maximum width preset */
  size?: ModalSize;
  /** Disable closing when clicking the overlay backdrop */
  disableOverlayClose?: boolean;
  /** Additional class names for the panel */
  className?: string;
}

const sizeMap: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[calc(100vw-2rem)]',
};

/**
 * Accessible modal dialog built on @headlessui/react.
 *
 * Provides focus trap, Escape-to-close, and overlay click handling out of
 * the box. The `actions` slot renders a footer bar for confirm/cancel buttons.
 *
 * @example
 * <Modal
 *   open={isOpen}
 *   onClose={close}
 *   title="Confirm prescription"
 *   actions={
 *     <>
 *       <Button variant="ghost" onClick={close}>Cancel</Button>
 *       <Button onClick={confirm}>Confirm</Button>
 *     </>
 *   }
 * >
 *   <p>Review the prescription details before confirming.</p>
 * </Modal>
 */
export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  actions,
  size = 'md',
  disableOverlayClose = false,
  className,
}) => {
  const handleOverlayClose = () => {
    if (!disableOverlayClose) {
      onClose();
    }
  };

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleOverlayClose}>
        {/* Backdrop */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-hidden="true" />
        </Transition.Child>

        {/* Panel */}
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel
                className={cn(
                  'w-full rounded-xl bg-white shadow-xl ring-1 ring-black/5',
                  sizeMap[size],
                  className,
                )}
              >
                {/* Header */}
                {(title || description) && (
                  <div className="border-b border-neutral-100 px-6 py-4">
                    {title && (
                      <Dialog.Title className="text-lg font-semibold text-neutral-900">
                        {title}
                      </Dialog.Title>
                    )}
                    {description && (
                      <Dialog.Description className="mt-1 text-sm text-neutral-500">
                        {description}
                      </Dialog.Description>
                    )}
                  </div>
                )}

                {/* Body */}
                {children && <div className="px-6 py-4">{children}</div>}

                {/* Footer / Actions */}
                {actions && (
                  <div className="flex items-center justify-end gap-3 border-t border-neutral-100 px-6 py-3">
                    {actions}
                  </div>
                )}

                {/* Close button */}
                <button
                  type="button"
                  className={cn(
                    'absolute right-3 top-3 rounded-md p-1.5 text-neutral-400',
                    'hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                  )}
                  onClick={onClose}
                  aria-label="Close dialog"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                  </svg>
                </button>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

Modal.displayName = 'Modal';
