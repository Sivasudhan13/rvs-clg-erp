import React from 'react';
import { MdSegment } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function SectionManagement() {
  return (
    <div>
      <PageHeader title="Section Management" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdSegment}
          title="Section Management"
          description="Section management module is under development."
        />
      </div>
    </div>
  );
}
