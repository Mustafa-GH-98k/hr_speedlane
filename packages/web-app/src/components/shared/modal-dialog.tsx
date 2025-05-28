'use client';

import React from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/shadcn-ui/alert-dialog';

interface ModalDialogProps {
  isToast?: boolean;
  openByDefault?: boolean;
  onClick: () => void;
  trigger: React.ReactNode;
  title: string;
  description?: string;
  cancelText?: string;
  confirmationText?: string;
}

const ModalDialog: React.FC<ModalDialogProps> = ({
  isToast = false,
  openByDefault = false,
  onClick,
  trigger,
  title,
  description,
  cancelText = 'Cancel',
  confirmationText = 'Confirm',
}: any) => {
  return (
    <AlertDialog defaultOpen={openByDefault}>
      <AlertDialogTrigger>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel className='w-full'>{cancelText}</AlertDialogCancel>
          {!isToast && (
            <AlertDialogAction
              className='w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground'
              onClick={onClick}
            >
              {confirmationText}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ModalDialog;
