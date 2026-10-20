import React from 'react';
import { MdEditNote } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function TheoryMarks() {
  return (
    <div>
      <PageHeader title="Theory Mark Entry" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdEditNote}
          title="Theory Mark Entry"
          description="Theory mark entry module is under development."
        />
      </div>
    </div>
  );
}
