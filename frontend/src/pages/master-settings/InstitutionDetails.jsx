import React from 'react';
import { MdSchool } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function InstitutionDetails() {
  return (
    <div>
      <PageHeader title="Institution Details" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdSchool}
          title="Institution Details"
          description="Institution configuration module is under development."
        />
      </div>
    </div>
  );
}
