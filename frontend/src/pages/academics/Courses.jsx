import React from 'react';
import { MdBook } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Courses() {
  return (
    <div>
      <PageHeader title="Courses" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdBook} title="Courses" description="Course management module is under development." />
      </div>
    </div>
  );
}
