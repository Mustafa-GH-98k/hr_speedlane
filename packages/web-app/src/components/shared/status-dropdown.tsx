'use client';

import React, { useState } from 'react';

import Dropdown from '@/components/ui/dropdown';

type StatusDropdownProps = {};

const StatusDropdown = ({}: StatusDropdownProps) => {
  const [dropdownValue, setDropdownValue] = useState<string | undefined>();

  return (
    <div className='flex'>
      <Dropdown
        placeholder='Select Status'
        // TODO: Get the options from user status API
        options={[
          { value: 'active', label: 'Active' },
          { value: 'on-boarding', label: 'On Boarding' },
          { value: 'probation', label: 'Probation' },
          { value: 'leave', label: 'On Leave' },
          { value: 'terminated', label: 'Terminated' },
        ]}
        value={dropdownValue}
        onValueChange={setDropdownValue}
        onClear={() => setDropdownValue('')}
      />
    </div>
  );
};

export default StatusDropdown;
