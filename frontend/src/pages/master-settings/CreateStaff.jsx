import React from 'react';
import { MdPersonAdd } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function CreateStaff() {
  return (
    <div>
      <PageHeader title="Create Staff Profile" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdPersonAdd}
          title="Create Staff Profile"
          description="This module is under development. Staff profiles can be created from the User List page."
        />
      </div>
    </div>
  );
}
