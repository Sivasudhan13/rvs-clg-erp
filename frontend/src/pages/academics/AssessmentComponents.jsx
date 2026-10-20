import React from 'react';
import { MdSettings } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AssessmentComponents() {
  return (
    <div>
      <PageHeader title="Assessment Components Settings" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdSettings}
          title="Assessment Components Settings"
          description="Assessment components configuration module is under development."
        />
      </div>
    </div>
  );
}
