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

interface ModalProps {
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
    <Sheet
      open={isSheetOpen}
      onOpenChange={setIsSheetOpen}
      defaultOpen={openByDefault}
    >
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>

        {children}

        <SheetFooter className='mt-auto'>
          <SheetClose asChild>
            <Button className='w-full' size='lg' variant='outline'>
              {cancelText}
            </Button>
          </SheetClose>
          <Button
            className='w-full'
            size='lg'
            onClick={onClick}
            variant='secondary'
          >
            {confirmationText}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default Modal;
