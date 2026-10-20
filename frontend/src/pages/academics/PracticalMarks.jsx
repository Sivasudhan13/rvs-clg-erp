import React from 'react';
import { MdScience } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function PracticalMarks() {
  return (
    <div>
      <PageHeader title="Practical/Project ESE Mark Entry" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdScience}
          title="Practical/Project ESE Mark Entry"
          description="Practical and project mark entry module is under development."
        />
      </div>
    </div>
  );
}
