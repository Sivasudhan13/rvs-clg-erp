import React from 'react';
import { MdTune } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function ERPSettings() {
  return (
    <div>
      <PageHeader title="ERP Base Settings" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdTune}
          title="ERP Settings"
          description="ERP base settings module is under development."
        />
      </div>
    </div>
  );
}
