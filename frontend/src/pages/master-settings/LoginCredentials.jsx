import React from 'react';
import { MdKey } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function LoginCredentials() {
  return (
    <div>
      <PageHeader title="Login Credential Dashboard" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdKey}
          title="Login Credentials"
          description="Login credential management module is under development. Passwords are never displayed in plaintext."
        />
      </div>
    </div>
  );
}
