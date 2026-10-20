import React from 'react';
import { MdMenuBook } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function ProgramCourses() {
  return (
    <div>
      <PageHeader title="Program Courses" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdMenuBook} title="Program Courses" description="Program-course mapping module is under development." />
      </div>
    </div>
  );
}
