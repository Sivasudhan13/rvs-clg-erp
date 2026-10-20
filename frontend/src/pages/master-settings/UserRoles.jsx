import React from 'react';
import { MdManageAccounts } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function UserRoles() {
  return (
    <div>
      <PageHeader title="User Role Information" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdManageAccounts}
          title="Role Management"
          description="Role management module is under development."
        />
      </div>
    </div>
  );
}
