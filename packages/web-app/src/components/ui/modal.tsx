'use client';

import React from 'react';

import { Button } from '@/components/shadcn-ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ReadOnlyProvider } from '@/contexts/read-only-context';

interface ModalProps {
  viewOnly?: boolean;
  isSheetOpen: boolean;
  setIsSheetOpen: (isOpen: boolean) => void;
  openByDefault?: boolean;
  onClick: () => void;
  trigger: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
  cancelText?: string;
  confirmationText?: string;
}

const Modal: React.FC<ModalProps> = ({
  viewOnly = false,
  isSheetOpen,
  setIsSheetOpen,
  openByDefault = false,
  onClick,
  trigger,
  title,
  description,
  children,
  cancelText = 'Cancel',
  confirmationText = 'Confirm',
}: any) => {
  return (
    <ReadOnlyProvider viewOnly={viewOnly}>
      <Sheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        defaultOpen={openByDefault}
      >
        <SheetTrigger>{trigger}</SheetTrigger>
        <SheetContent side={'right'} className='w-full'>
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {description && <SheetDescription>{description}</SheetDescription>}
          </SheetHeader>
          <div className='flex flex-col h-full w-full'>
            {children}

            {!viewOnly && (
              <SheetFooter className={'mt-auto mb-6'}>
                <SheetClose asChild className='w-full'>
                  <Button variant={'outline'}>{cancelText}</Button>
                </SheetClose>
                <Button
                  className='w-full'
                  onClick={onClick}
                  variant={'secondary'}
                >
                  {confirmationText}
                </Button>
              </SheetFooter>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </ReadOnlyProvider>
  );
};

export default Modal;
