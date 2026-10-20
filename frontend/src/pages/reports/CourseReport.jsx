import React from 'react';
import { MdBook } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function CourseReport() {
  return (
    <div>
      <PageHeader title="Course Report" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdBook} title="Course Report" description="Course report module is under development." />
      </div>
    </div>
  );
}
